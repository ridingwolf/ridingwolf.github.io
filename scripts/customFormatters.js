import { formatSectionHeader, formatData } from './formatters.js'
import { createHtmlTag, createDiv, createElements } from './htmlRendering.js'
import { renderCameraIcon } from './svgAssets.js';
import { getSkillMatrixSectionName } from './skillMatrix.js';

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
    const longest = Math.max(1, ...Object.values(matrix).flat().map(({ months }) => months));

    return createElements(matrix, group => createDiv(
        createDiv(group, { class: 'matrix-group-name' }) +
        createDiv(
            createElements(matrix[group], ({ name, months }) => createDiv(
                createHtmlTag('span', name, { class: 'skill' }) +
                createHtmlTag(
                    'span',
                    createHtmlTag('span', '', { style: `width: ${Math.round(months / longest * 100)}%` }),
                    { class: 'bar' }) +
                createHtmlTag('span', formatSkillDuration(months, durationSettings), { class: 'duration' }),
                { class: 'matrix-row' }
            )),
            { class: 'matrix-rows' }
        ),
        { class: 'matrix-group' }
    ));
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
        canFormat: (section, metaData) => section !== undefined && section === getSkillMatrixSectionName(metaData),
        formatContent: formatSkillMatrix,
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
