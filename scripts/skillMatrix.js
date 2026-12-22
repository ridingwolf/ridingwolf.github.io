function toMonthNumber(date){
	return date.getFullYear() * 12 + date.getMonth();
}

// "March 2018" => number of months since year 0, so periods can be subtracted
function parseMonth(text, monthNames){
	const [, month, year] = (text || '').trim().match(/^([a-z]+)\s+(\d{4})$/i) || [];
	const monthIndex = monthNames.indexOf((month || '').toLowerCase());

	return monthIndex < 0 ? undefined : Number(year) * 12 + monthIndex;
}

// the months of a period, months that are still in the future are not counted as experience
function parsePeriodMonths(period, currentMonth, monthNames){
	const [start, end] = (period || '').split(/\s+-\s+/).map(month => parseMonth(month, monthNames));
	if(start === undefined || start > currentMonth)
		return [];

	const lastMonth = Math.min(end === undefined ? currentMonth : end, currentMonth);
	if(lastMonth < start)
		return [];

	return Array.from({ length: lastMonth - start + 1 }, (_, index) => start + index);
}

function parsePeriod(period, currentMonth, monthNames){
	return parsePeriodMonths(period, currentMonth, monthNames).length || undefined;
}

// a general skill has its own periods, they are added together
function calculateGeneralSkillMonths(skill, currentMonth, monthNames){
	return ((skill || {})['Periods'] || [])
		.map(period => parsePeriod(period, currentMonth, monthNames) || 0)
		.reduce((total, months) => total + months, 0);
}

function lowerCaseKeys(object = {}){
	return Object.keys(object).reduce((result, key) => ({ ...result, [key.toLowerCase()]: object[key] }), {});
}

// the meta data comes from Curriculum_vitae.MetaData.json:
// - monthNames: the lower case names of the months, in calendar order, used to read the periods of the experiences
// - skillMatrix.sectionName: the title of the section that shows the matrix, without it no matrix is added
// - skillMatrix.skillGroups: the properties of an experience that hold the skills, each one becomes a group in the matrix
// - skillMatrix.durationCorrectionsInMonths: months that are added to the calculated duration (negative to subtract), for skills that were not used during the whole period
// - skillMatrix.groupedSkills: extra items per group that count every month in which at least one of the listed skills was used,
//   in an experience or as a general skill, each month is only counted once,
//   the listed skills are not shown on their own but listed under that item, as its 'skills'.
//   above skillMatrix.duration.maximumRelevantNumberOfYears every duration is shown the same, there the items are shown in the order they have in the meta data
// - generalSkills.sectionName: the section with the skills that are not linked to an experience, their 'Type' is the group they are added to
function calculateSkillGroup(experiences, generalSkills, group, currentMonth, metaData){
	const { monthNames = [], skillMatrix = {} } = metaData;
	const durationCorrectionsInMonths = lowerCaseKeys(skillMatrix.durationCorrectionsInMonths);
	const groupedSkills = (skillMatrix.groupedSkills || {})[group] || {};
	const skills = {};
	const addMonths = (name, months) => {
		const key = name.toLowerCase();
		const skill = skills[key] || (skills[key] = { name, months: 0 });
		skill.months += months;
	};
	const skillGroupMonths = {};
	const addSkillGroupMonths = (skillNames, months) => {
		const usedSkills = skillNames.map(name => name.toLowerCase());
		Object
			.keys(groupedSkills)
			.filter(name => groupedSkills[name].some(skill => usedSkills.includes(skill.toLowerCase())))
			.forEach(name => months.forEach(month => (skillGroupMonths[name] || (skillGroupMonths[name] = new Set())).add(month)));
	};

	experiences.forEach(experience => {
		const months = parsePeriodMonths(experience['Period'], currentMonth, monthNames);
		if(months.length === 0)
			return;

		(experience[group] || []).forEach(name => addMonths(name, months.length));
		addSkillGroupMonths(experience[group] || [], months);
	});

	Object
		.keys(generalSkills)
		.filter(name => (generalSkills[name] || {})['Type'] === group)
		.forEach(name => {
			const months = calculateGeneralSkillMonths(generalSkills[name], currentMonth, monthNames);
			if(months)
				addMonths(name, months);

			((generalSkills[name] || {})['Periods'] || [])
				.forEach(period => addSkillGroupMonths([name], parsePeriodMonths(period, currentMonth, monthNames)));
		});

	Object
		.keys(skillGroupMonths)
		.forEach(name => addMonths(name, skillGroupMonths[name].size));

	const calculatedSkills = Object
		.values(skills)
		.map(({ name, months }) => ({ name, months: Math.max(0, months + (durationCorrectionsInMonths[name.toLowerCase()] || 0)) }))
		.sort((a, b) => b.months - a.months || a.name.localeCompare(b.name));

	const skillsByGroupKey = lowerCaseKeys(groupedSkills);
	const groupedSkillNames = Object.values(skillsByGroupKey).flat().map(name => name.toLowerCase());
	const isListedIn = (groupName, name) => (skillsByGroupKey[groupName.toLowerCase()] || [])
		.some(skill => skill.toLowerCase() === name.toLowerCase());

	// above the maximum the durations no longer differ on the page, so there the order of the meta data is used:
	// the grouped skills in the order they are listed, followed by the other skills
	const { maximumRelevantNumberOfYears } = skillMatrix.duration || {};
	const maximumMonths = maximumRelevantNumberOfYears > 0 ? maximumRelevantNumberOfYears * 12 : Infinity;
	const relevantMonths = ({ months }) => Math.min(months, maximumMonths + 1);
	const groupNames = Object.keys(skillsByGroupKey);
	const groupOrder = ({ name }) => groupNames.includes(name.toLowerCase()) ? groupNames.indexOf(name.toLowerCase()) : groupNames.length;

	return calculatedSkills
		.filter(({ name }) => !groupedSkillNames.includes(name.toLowerCase()))
		.map(skill => skill.name.toLowerCase() in skillsByGroupKey
			? { ...skill, skills: calculatedSkills.filter(({ name }) => isListedIn(skill.name, name)) }
			: skill)
		.sort((a, b) => relevantMonths(b) - relevantMonths(a)
			|| (relevantMonths(a) > maximumMonths ? groupOrder(a) - groupOrder(b) : 0));
}

function calculateSkillMatrix(experiences = [], metaData = {}, now = new Date(), generalSkills = {}){
	const currentMonth = toMonthNumber(now);
	const { skillGroups = [] } = (metaData || {}).skillMatrix || {};

	return skillGroups.reduce(
		(matrix, group) => ({ ...matrix, [group]: calculateSkillGroup(experiences || [], generalSkills || {}, group, currentMonth, metaData || {}) }),
		{}
	);
}

// keeps the order of the sections, the matrix is placed right after the experiences it is calculated from
function getExperienceSectionName(metaData){
	return ((metaData || {}).experience || {}).sectionName;
}

function getGeneralSkillsSectionName(metaData){
	return ((metaData || {}).generalSkills || {}).sectionName;
}

function getSkillMatrixSectionName(metaData){
	return ((metaData || {}).skillMatrix || {}).sectionName;
}

function addSkillMatrix(data, metaData = {}, now = new Date()){
	const skillMatrixSectionName = getSkillMatrixSectionName(metaData);
	if(!skillMatrixSectionName)
		return data;

	const generalSkillsSectionName = getGeneralSkillsSectionName(metaData);
	const generalSkills = data[generalSkillsSectionName];
	const experienceSectionName = getExperienceSectionName(metaData);
	const { showAfterSection = experienceSectionName } = metaData.skillMatrix;
	const skillMatrix = calculateSkillMatrix(data[experienceSectionName], metaData, now, generalSkills);

	// the general skills are shown in the matrix, so their own section is left out
	const result = Object.keys(data).reduce((result, sectionName) => {
		if(sectionName === generalSkillsSectionName)
			return result;

		result[sectionName] = data[sectionName];
		if(sectionName === showAfterSection)
			result[skillMatrixSectionName] = skillMatrix;

		return result;
	}, {});

	// an unknown section to show the matrix after, puts it at the end
	if(!(skillMatrixSectionName in result))
		result[skillMatrixSectionName] = skillMatrix;

	return result;
}

export {
	getExperienceSectionName,
	getGeneralSkillsSectionName,
	getSkillMatrixSectionName,
	calculateSkillMatrix,
	addSkillMatrix,
}
