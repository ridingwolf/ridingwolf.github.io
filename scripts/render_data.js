import {
	createHtmlTag,
	createElements,
 } from './htmlRendering.js';
import {
	renderPrintIcon,
	renderStamp,
} from './svgAssets.js';
import { getCustomFormattersForSection } from './customFormatters.js';
import { formatSection } from './formatters.js';
import initializeBehaviours from './behaviour.js';
import { addSkillMatrix } from './skillMatrix.js';

// when a fallback is given it is used when the file can't be loaded, otherwise the callback is never called
function loadJson(url, callback, fallback) {
	// nicked from http://codepen.io/KryptoniteDove/post/load-json-file-locally-using-pure-javascript
    var request = new XMLHttpRequest();
    request.overrideMimeType("application/json");
    request.open('GET', url, true); 
    request.onreadystatechange = function () {
        if (request.readyState != 4)
            return;

        if (request.status == "200")
            callback(JSON.parse(request.responseText));
        else if (fallback !== undefined)
            callback(fallback);
    };
    request.send(null);  
}

function loadResumeData(callback) {
	loadJson('/Curriculum_vitae.json', function (data) {
		loadJson('/Curriculum_vitae.MetaData.json', function (metaData) { callback(data, metaData); }, {});
	});
}

function setPageTitle(data){
	document
		.getElementsByTagName('title')[0]
		.innerHTML += ' - ' + data['Personal summary']['Name'];
}

function render(data, metaData){
	var resume = document.getElementById('loading-screen');
	resume.setAttribute('id', 'resume')
	resume.innerHTML = 
		createHtmlTag('a', renderStamp(), { href: 'https://wolfcraft.io', class: 'home-link' }) +
		createHtmlTag('h1', 'Curriculum vitae') + 
		createElements(data, sectionName => formatSection(sectionName, data[sectionName], getCustomFormattersForSection(sectionName, metaData))) +
		renderPrintIcon(['behaviour-not-defined']);

	initializeBehaviours();
}

function usesInternetExploder(){
	return navigator.appName == "Microsoft Internet Explorer" || (navigator.appName == "Netscape" && navigator.appVersion.indexOf("Trident") >= 0);
}

function showErrorMessage(message){
	var warning = document.getElementById('loading-screen') || document.getElementById('resume');
	if(null == warning) {
		alert('Something went horribly wrong, could not find warning box.');
		return;
	}

	warning.removeAttribute('id');
	warning.setAttribute('class', 'warning');
	warning.innerHTML = message;
}

(function automaticloading(){
	loadResumeData(function processData(data, metaData){
		try{
			setPageTitle(data);
			if(usesInternetExploder())
				showErrorMessage('This site is not supported in Internet Explorer. <br/><br/>Please upgrade to <em>Microsoft Edge</em> or use a <em>different browser</em> to view this content.');
			else
				render(addSkillMatrix(data, metaData), metaData);
		} catch (exception) {
			var errorMessage = 'Something went wrong.<br/><br/>' + 
								'Please <a href="https://github.com/ridingwolf/ridingwolf.github.io/issues">log the issue</a>, so I can fix it.<br/><br/>' +
								'<em>Error:</em> ' + exception + '<br/>' +
								'<em>Browser:</em> ' + navigator.appName + '; ' + navigator.appVersion;
			showErrorMessage(errorMessage);
		}
	});
})();
