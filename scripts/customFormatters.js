import { formatSectionHeader } from './formatters.js'
import { createHtmlTag, createDiv, createElements } from './htmlRendering.js'
import { renderCameraIcon } from './svgAssets.js';
import { getSkillMatrixSectionName } from './skillMatrix.js';

// anything over 1y 6m is shown in full years, rounded up
function formatDuration(months){
    if(months > 18)
        return `${Math.ceil(months / 12)}y`;

    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;

    return [
        years > 0 ? `${years}y` : '',
        remainingMonths > 0 ? `${remainingMonths}m` : '',
    ].join(' ').trim();
}

function formatSkillMatrix(matrix){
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
                createHtmlTag('span', formatDuration(months), { class: 'duration' }),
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
        return formatter ? { ...customFormatters, [formatterName]: formatter } : customFormatters;
    }, {});
}

export { getCustomFormattersForSection };
