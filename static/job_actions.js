var selectedJob = null;

async function showJobDetails(jobId) {
    if (selectedJob !== null) {
        selectedJob.classList.remove('job-item-selected');
    }
    console.log('Showing job details: ' + jobId); 
    var newSelectedJob = document.querySelector(`.job-item[data-job-id="${jobId}"]`);
    newSelectedJob.classList.add('job-item-selected');
    selectedJob = newSelectedJob;

    const response = await fetch('/job_details/' + jobId);
    const jobData = await response.json();

    if (selectedJob === newSelectedJob) updateJobDetails(jobData);
}

function updateJobDetails(job) {
    var jobDetailsDiv = document.getElementById('job-details');
    console.log('Updating job details: ' + job.id); // Log the jobId here
    var html = '<header><h2 class="job-title">' + job.title + '</h2>';
    html += '<p class="job-detail">' + job.company + ' &middot; ' + job.location + ' &middot; ' + job.date + '</p></header>';
    html += '<div class="button-container">';
    html += '<a href="' + job.job_url + '" class="job-button">Go to job</a>';
    html += '<button class="job-button" onclick="markAsApplied(' + job.id + ')">Applied</button>';
    html += '<button class="job-button" onclick="markAsRejected(' + job.id + ')">Rejected</button>';
    html += '<button class="job-button" onclick="markAsInterview(' + job.id + ')">Interview</button>';
    html += '<button ' + (selectedJob.closest('.is-hidden') ? 'hidden ' : '') + 'class="job-button hide-action"  onclick="hideJob(' + job.id + ')">Hide</button>';
    html += '</div>';
    html += '<article class="job-description"></article>';

    jobDetailsDiv.innerHTML = html;
    const article = jobDetailsDiv.querySelector('article');
    for (const line of (job.job_description || '').split(/\r?\n/)) {
        const label = line.trim();
        if (!label) continue;
        const heading = /^(job description|what you['\u2019]ll (bring|build)|where you belong|additional information|about SAP|compensation range transparency|pay|what we look for|what we offer|what you[?']ll do|about us|about the role|responsibilities|requirements|qualifications|bonus points|benefits|compensation|salary|who we are|who you are|how to apply)$/i;
        const isHeading = label.length < 80 && !/^[-?]/.test(label) &&
            (heading.test(label) || label.endsWith(':') || /^[A-Z][A-Z &-]+$/.test(label));
        const block = document.createElement(isHeading ? 'h3' : 'p');
        block.textContent = label;
        if (/^[-?]\s/.test(label)) block.className = 'bullet';
        article.appendChild(block);
    }

}


function markAsApplied(jobId) {
    console.log('Marking job as applied: ' + jobId)
    fetch('/mark_applied/' + jobId, { method: 'POST' })
        .then(response => response.json())
        .then(data => {
            console.log(data);  // Log the response
            if (data.success) {
                var jobCard = document.querySelector(`.job-item[data-job-id="${jobId}"]`);
                jobCard.classList.add('job-item-applied');
            }
        });
}

function markAsRejected(jobId) {
    console.log('Marking job as rejected: ' + jobId)
    fetch('/mark_rejected/' + jobId, { method: 'POST' })
        .then(response => response.json())
        .then(data => {
            console.log(data);  // Log the response
            if (data.success) {
                var jobCard = document.querySelector(`.job-item[data-job-id="${jobId}"]`);
                jobCard.classList.add('job-item-rejected');
            }
        });
}

const toggleHidden = document.getElementById('toggle-hidden');
const savedJobs = document.getElementById('saved-jobs');

function advanceSelection(row) {
    if (!row.contains(selectedJob)) return;
    let next = row.nextElementSibling;
    while (next && next.matches('.is-hidden')) next = next.nextElementSibling;
    if (next) {
        showJobDetails(next.querySelector('.job-item').dataset.jobId);
    } else {
        selectedJob.classList.remove('job-item-selected');
        selectedJob = null;
        document.getElementById('job-details').replaceChildren();
    }
}

toggleHidden.addEventListener('click', () => {
    const expanded = savedJobs.classList.toggle('show-hidden');
    toggleHidden.setAttribute('aria-expanded', String(expanded));
    toggleHidden.textContent = expanded ? 'Hide hidden jobs' : 'Show hidden jobs';
    if (!expanded && selectedJob?.closest('.is-hidden')) {
        advanceSelection(selectedJob.parentElement);
    }
});

async function setHidden(jobId, hidden, button) {
    const card = savedJobs.querySelector(`.job-item[data-job-id="${jobId}"]`);
    const row = card.parentElement;
    button.disabled = true;
    try {
        const action = hidden ? 'hide_job' : 'unhide_job';
        const response = await fetch('/' + action + '/' + jobId, { method: 'POST' });
        if (!response.ok || !(await response.json()).success) {
            throw new Error('Could not update job visibility');
        }
        row.classList.toggle('is-hidden', hidden);
        if (hidden) advanceSelection(row);
        if (selectedJob === card && !hidden) card.focus();
        if (selectedJob === card || hidden) {
            const hideButton = document.querySelector('.hide-action');
            if (hideButton) hideButton.hidden = !!selectedJob?.closest('.is-hidden');
        }
    } catch (error) {
        alert('Could not update job visibility. Please try again.');
    } finally {
        button.disabled = false;
    }
}

function hideJob(jobId) {
    return setHidden(jobId, true, document.querySelector('.hide-action'));
}

function unhideJob(jobId, button) {
    return setHidden(jobId, false, button);
}

function markAsInterview(jobId) {
    console.log('Marking job as interview: ' + jobId)
    fetch('/mark_interview/' + jobId, { method: 'POST' })
        .then(response => response.json())
        .then(data => {
            console.log(data);  // Log the response
            if (data.success) {
                var jobCard = document.querySelector(`.job-item[data-job-id="${jobId}"]`);
                jobCard.classList.add('job-item-interview');
            }
        });
}
