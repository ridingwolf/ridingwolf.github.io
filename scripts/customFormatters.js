import { formatSectionHeader, formatData } from './formatters.js'
import { createHtmlTag, createDiv, createElements } from './htmlRendering.js'
import { renderCameraIcon } from './svgAssets.js';
import { getExperienceSectionName, getGeneralSkillsSectionName, getSkillMatrixSectionName } from './skillMatrix.js';

// the settings come from skillMatrix.duration in the meta data:
// - a duration above maximumRelevantNumberOfYears is shown as that number of years with a plus
// - a duration above roundToYearsAboveNumberOfMonths is shown in full years, rounded up
function formatSkillDuration(months, { roundToYearsAboveNumberOfMonths, maximumRelevantNumberOfYears } = {}){
    if(months > maximumRelevantNumberOfYears * 12)
        return `${maximumRelevantNumberOfYears}y+`;

    if(months > roundToYearsAboveNumberOfMonths)
        return `${Math.ceil(months / 12)}y`;

    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;

    return [
        years > 0 ? `${years}y` : '',
        remainingMonths > 0 ? `${remainingMonths}m` : '',
    ].join(' ').trim();
}

function formatSkillMatrix(matrix, metaData){
    const durationSettings = ((metaData || {}).skillMatrix || {}).duration || {};
    // the bars stop at maximumRelevantNumberOfYears, everything above it gets a full bar
    const maximumMonths = durationSettings.maximumRelevantNumberOfYears > 0 ? durationSettings.maximumRelevantNumberOfYears * 12 : Infinity;
    const barMonths = months => Math.min(months, maximumMonths);
    const longest = Math.max(1, ...Object.values(matrix).flat().map(({ months }) => barMonths(months)));

    // the skills in skillMatrix.hiddenSkills stay in the page, but are not shown on screen or in print
    const hiddenSkills = (((metaData || {}).skillMatrix || {}).hiddenSkills || []).map(name => name.toLowerCase());
    const isHidden = name => hiddenSkills.includes(name.toLowerCase());

    return createElements(matrix, group => createDiv(
        createDiv(group, { class: 'matrix-group-name' }) +
        createDiv(
            createElements(matrix[group], ({ name, months }) => createDiv(
                createHtmlTag('span', name, { class: 'skill' }) +
                createHtmlTag(
                    'span',
                    createHtmlTag('span', '', { style: `width: ${Math.round(barMonths(months) / longest * 100)}%` }),
                    { class: 'bar' }) +
                createHtmlTag('span', formatSkillDuration(months, durationSettings), { class: 'duration' }),
                { class: isHidden(name) ? 'matrix-row hidden-skill' : 'matrix-row' }
            )),
            { class: 'matrix-rows' }
        ),
        { class: 'matrix-group' }
    ));
}

// every general skill is an object with a type and periods, only the names are shown
function formatGeneralSkills(skills){
    return formatData(Object.keys(skills || {}));
}

// experience.combinedProperties in the meta data lists the properties of an experience that are shown as one list,
// the combined list takes the place of the first property it combines
function combineExperienceProperties(experience, combinedProperties){
    return Object.keys(combinedProperties).reduce((combined, combinedName) => {
        const propertyNames = combinedProperties[combinedName] || [];
        const values = propertyNames.flatMap(name => combined[name] || []);

        return Object.keys(combined).reduce((result, name) => {
            if(!propertyNames.includes(name))
                result[name] = combined[name];
            else if(!(combinedName in result) && values.length > 0)
                result[combinedName] = values;

            return result;
        }, {});
    }, experience);
}

function formatExperiences(experiences, metaData){
    const { combinedProperties = {} } = (metaData || {}).experience || {};

    return formatData((experiences || []).map(experience => combineExperienceProperties(experience, combinedProperties)));
}

const sectionFormatters = [
    {
        canFormat: section => (section || '').match(/photography/gi),
        formatHeader: section => formatSectionHeader(
            createHtmlTag(
                'a',
                `${renderCameraIcon()}${section} `,
                { href : 'https://photography.wolfcraft.io', target: '_blank' }))
    },
    {
        canFormat: (section, metaData) => section !== undefined && section === getExperienceSectionName(metaData),
        formatContent: formatExperiences,
    },
    {
        canFormat: (section, metaData) => section !== undefined && section === getSkillMatrixSectionName(metaData),
        formatContent: formatSkillMatrix,
    },
    {
        canFormat: (section, metaData) => section !== undefined && section === getGeneralSkillsSectionName(metaData),
        formatContent: formatGeneralSkills,
    }
]

function findFormatter(sectionName, formatterName, metaData) {
    const formatters = sectionFormatters
        .filter(({ canFormat = () => false }) => canFormat(sectionName, metaData))
        .map(sectionFormatter => sectionFormatter[formatterName])
        .filter(formatter => formatter !== undefined);

    if (formatters.length > 1)
        console.warn(`multiple section ${formatterName} formatters found for '${sectionName}'`);

    return formatters[0];
}

function getCustomFormattersForSection(sectionName, metaData) {
    return ['formatHeader', 'formatContent'].reduce((customFormatters, formatterName) => {
        const formatter = findFormatter(sectionName, formatterName, metaData);
        return formatter
            ? { ...customFormatters, [formatterName]: (...args) => formatter(...args, metaData) }
            : customFormatters;
    }, {});
}

export { getCustomFormattersForSection };
