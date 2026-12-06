const skillMatrixSectionName = 'Skill matrix';
const skillGroups = ['Technologies', 'Methodologies'];
// months that are subtracted from the calculated duration, for skills that were not used during the whole period
const durationCorrections = {
	'agentic ai': -11,
	'vue.js': -25,
	'f#': -25,
	'data streaming': -25,
	'node.js': -36
};
// extra items that count every experience using at least one of the listed skills, each experience is only counted once
const combinedSkills = {
	'Technologies': {
		'UI (combined, web)': ['Angular', 'Blazor', 'Vue.js', 'NVelocity', 'Spark View Engine'],
		'UI (combined, windows)': ['WinForms', 'WPF'],
	},
};
const monthNames = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

function toMonthNumber(date){
	return date.getFullYear() * 12 + date.getMonth();
}

// "March 2018" => number of months since year 0, so periods can be subtracted
function parseMonth(text){
	const [, month, year] = (text || '').trim().match(/^([a-z]+)\s+(\d{4})$/i) || [];
	const monthIndex = monthNames.indexOf((month || '').toLowerCase());

	return monthIndex < 0 ? undefined : Number(year) * 12 + monthIndex;
}

// months that are still in the future are not counted as experience
function parsePeriod(period, currentMonth){
	const [start, end] = (period || '').split(/\s+-\s+/).map(parseMonth);
	if(start === undefined || start > currentMonth)
		return undefined;

	const lastMonth = Math.min(end === undefined ? currentMonth : end, currentMonth);
	return lastMonth - start + 1;
}

function calculateSkillGroup(experiences, group, currentMonth){
	const skills = {};

	experiences.forEach(experience => {
		const months = parsePeriod(experience['Period'], currentMonth);
		if(!months)
			return;

		const usedSkills = (experience[group] || []).map(name => name.toLowerCase());
		const usedCombinedSkills = Object
			.keys(combinedSkills[group] || {})
			.filter(name => combinedSkills[group][name].some(skill => usedSkills.includes(skill.toLowerCase())));

		[...(experience[group] || []), ...usedCombinedSkills].forEach(name => {
			const key = name.toLowerCase();
			const skill = skills[key] || (skills[key] = { name, months: 0 });
			skill.months += months;
		});
	});

	return Object
		.values(skills)
		.map(({ name, months }) => ({ name, months: Math.max(0, months + (durationCorrections[name.toLowerCase()] || 0)) }))
		.sort((a, b) => b.months - a.months || a.name.localeCompare(b.name));
}

function calculateSkillMatrix(experiences = [], now = new Date()){
	const currentMonth = toMonthNumber(now);

	return skillGroups.reduce(
		(matrix, group) => ({ ...matrix, [group]: calculateSkillGroup(experiences, group, currentMonth) }),
		{}
	);
}

// keeps the order of the sections, the matrix is placed right after the experiences it is calculated from
function addSkillMatrix(data, now = new Date()){
	return Object.keys(data).reduce((result, sectionName) => {
		result[sectionName] = data[sectionName];
		if(sectionName === 'Experience')
			result[skillMatrixSectionName] = calculateSkillMatrix(data[sectionName], now);

		return result;
	}, {});
}

export {
	skillMatrixSectionName,
	calculateSkillMatrix,
	addSkillMatrix,
}
