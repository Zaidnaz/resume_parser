document.addEventListener('DOMContentLoaded', () => {
    const resumeForm = document.getElementById('resume-form');
    const resumeFileInput = document.getElementById('resume-file');
    const fileDropArea = document.querySelector('.file-drop-area');
    const fileMsg = document.querySelector('.file-msg');
    const resultsContainer = document.getElementById('results-container');
    const loader = document.getElementById('loader');
    const errorMessage = document.getElementById('error-message');
    const parsedResultsDiv = document.getElementById('parsed-results');

    const API_URL = 'http://127.0.0.1:8000/parse-resume/';

    // Drag and drop functionality
    fileDropArea.addEventListener('dragover', (event) => {
        event.preventDefault();
        fileDropArea.classList.add('is-active');
    });
    fileDropArea.addEventListener('dragleave', () => {
        fileDropArea.classList.remove('is-active');
    });
    fileDropArea.addEventListener('drop', (event) => {
        event.preventDefault();
        fileDropArea.classList.remove('is-active');
        const files = event.dataTransfer.files;
        if (files.length > 0) {
            resumeFileInput.files = files;
            updateFileMsg();
        }
    });

    resumeFileInput.addEventListener('change', updateFileMsg);

    function updateFileMsg() {
        if (resumeFileInput.files.length > 0) {
            fileMsg.textContent = resumeFileInput.files[0].name;
        } else {
            fileMsg.textContent = 'or drag and drop a PDF here';
        }
    }

    resumeForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        if (resumeFileInput.files.length === 0) {
            showError('Please select a file first.');
            return;
        }

        const file = resumeFileInput.files[0];
        const formData = new FormData();
        formData.append('file', file);

        // Show loader and hide previous results/errors
        resultsContainer.classList.remove('hidden');
        loader.classList.remove('hidden');
        parsedResultsDiv.classList.add('hidden');
        errorMessage.classList.add('hidden');

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Something went wrong.');
            }

            const data = await response.json();
            displayResults(data);

        } catch (error) {
            showError(error.message);
        } finally {
            loader.classList.add('hidden');
        }
    });

    function displayResults(data) {
        parsedResultsDiv.innerHTML = ''; // Clear previous results

        // Basic Info
        const basicInfoHtml = `
            <div class="results-section">
                <h2>${data.name || 'N/A'}</h2>
                <div class="info-card">
                    <h3>Contact Information</h3>
                    <p><strong>Email:</strong> ${data.contact_information?.email || 'N/A'}</p>
                    <p><strong>Phone:</strong> ${data.contact_information?.phone || 'N/A'}</p>
                    <p><strong>LinkedIn:</strong> ${data.contact_information?.linkedin ? `<a href="${data.contact_information.linkedin}" target="_blank">${data.contact_information.linkedin}</a>` : 'N/A'}</p>
                </div>
                <div class="info-card">
                    <h3>Summary</h3>
                    <p>${data.summary || 'N/A'}</p>
                </div>
            </div>
        `;
        parsedResultsDiv.insertAdjacentHTML('beforeend', basicInfoHtml);
        
        // Experience
        if (data.experience && data.experience.length > 0) {
            const experienceHtml = data.experience.map(exp => `
                <div class="experience-item">
                    <h3>${exp.job_title || 'N/A'}</h3>
                    <div class="company-date">
                        <span>${exp.company || 'N/A'}</span>
                        <span>${exp.dates || 'N/A'}</span>
                    </div>
                    <ul>
                        ${(exp.responsibilities || []).map(res => `<li>${res}</li>`).join('')}
                    </ul>
                </div>
            `).join('');
            parsedResultsDiv.insertAdjacentHTML('beforeend', `<div class="results-section"><h2>Work Experience</h2>${experienceHtml}</div>`);
        }
        
        // Education
        if (data.education && data.education.length > 0) {
            const educationHtml = data.education.map(edu => `
                <div class="education-item">
                     <h3>${edu.degree || 'N/A'}</h3>
                     <p>${edu.institution || 'N/A'} (${edu.year || 'N/A'})</p>
                </div>
            `).join('');
             parsedResultsDiv.insertAdjacentHTML('beforeend', `<div class="results-section"><h2>Education</h2>${educationHtml}</div>`);
        }

        // Skills
        if (data.skills && data.skills.length > 0) {
            const skillsHtml = `<ul class="skills-list">${data.skills.map(skill => `<li>${skill}</li>`).join('')}</ul>`;
            parsedResultsDiv.insertAdjacentHTML('beforeend', `<div class="results-section"><h2>Skills</h2>${skillsHtml}</div>`);
        }

        parsedResultsDiv.classList.remove('hidden');
    }

    function showError(message) {
        errorMessage.textContent = `Error: ${message}`;
        errorMessage.classList.remove('hidden');
        parsedResultsDiv.classList.add('hidden');
    }
});