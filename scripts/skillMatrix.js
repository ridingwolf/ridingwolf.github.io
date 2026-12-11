function toMonthNumber(date){
	return date.getFullYear() * 12 + date.getMonth();
}

// "March 2018" => number of months since year 0, so periods can be subtracted
function parseMonth(text, monthNames){
	const [, month, year] = (text || '').trim().match(/^([a-z]+)\s+(\d{4})$/i) || [];
	const monthIndex = monthNames.indexOf((month || '').toLowerCase());

	return monthIndex < 0 ? undefined : Number(year) * 12 + monthIndex;
}

// months that are still in the future are not counted as experience
function parsePeriod(period, currentMonth, monthNames){
	const [start, end] = (period || '').split(/\s+-\s+/).map(month => parseMonth(month, monthNames));
	if(start === undefined || start > currentMonth)
		return undefined;

	const lastMonth = Math.min(end === undefined ? currentMonth : end, currentMonth);
	if(lastMonth < start)
		return undefined;

	return lastMonth - start + 1;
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
// - skillMatrix.combinedSkills: extra items per group that count every experience using at least one of the listed skills, each experience is only counted once
// - generalSkills.sectionName: the section with the skills that are not linked to an experience, their 'Type' is the group they are added to
function calculateSkillGroup(experiences, generalSkills, group, currentMonth, metaData){
	const { monthNames = [], skillMatrix = {} } = metaData;
	const durationCorrectionsInMonths = lowerCaseKeys(skillMatrix.durationCorrectionsInMonths);
	const combinedSkills = (skillMatrix.combinedSkills || {})[group] || {};
	const skills = {};
	const addMonths = (name, months) => {
		const key = name.toLowerCase();
		const skill = skills[key] || (skills[key] = { name, months: 0 });
		skill.months += months;
	};

	experiences.forEach(experience => {
		const months = parsePeriod(experience['Period'], currentMonth, monthNames);
		if(!months)
			return;

		const usedSkills = (experience[group] || []).map(name => name.toLowerCase());
		const usedCombinedSkills = Object
			.keys(combinedSkills)
			.filter(name => combinedSkills[name].some(skill => usedSkills.includes(skill.toLowerCase())));

		[...(experience[group] || []), ...usedCombinedSkills].forEach(name => addMonths(name, months));
	});

	Object
		.keys(generalSkills)
		.filter(name => (generalSkills[name] || {})['Type'] === group)
		.forEach(name => {
			const months = calculateGeneralSkillMonths(generalSkills[name], currentMonth, monthNames);
			if(months)
				addMonths(name, months);
		});

	return Object
		.values(skills)
		.map(({ name, months }) => ({ name, months: Math.max(0, months + (durationCorrectionsInMonths[name.toLowerCase()] || 0)) }))
		.sort((a, b) => b.months - a.months || a.name.localeCompare(b.name));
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
