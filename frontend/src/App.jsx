import React, { useEffect, useMemo, useState } from 'react';
import { Routes, Route, useNavigate, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage.jsx';
import {
  BriefcaseBusiness,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  FileText,
  LogIn,
  LogOut,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  UserRound,
  UsersRound
} from 'lucide-react';
import { api } from './api.js';

const carouselCards = [
  {
    title: 'Search roles by domain',
    body: 'Candidates can discover jobs by skill area, company, location, and work mode before applying.'
  },
  {
    title: 'Showcase your profile',
    body: 'Job seekers can maintain skills, experience, summary, and an attached resume for recruiter review.'
  },
  {
    title: 'Recruiter hiring desk',
    body: 'Employers can publish vacancies, review real applicants, accept or reject them, and schedule interviews.'
  },
  {
    title: 'Skill-match confidence',
    body: 'Applications are compared against recruiter-required skills, and interviews unlock only above 60% match.'
  }
];

const sampleJobs = [
  {
    id: 'demo-frontend',
    title: 'Frontend Engineer',
    company: 'Northstar Labs',
    employerId: 'demo-employer',
    domain: 'Software Development',
    location: 'Remote',
    workMode: 'Remote',
    employmentType: 'Full-time',
    recruiterEmail: 'recruiter@northstar.example',
    requiredSkills: ['React', 'TypeScript', 'Design Systems'],
    description: 'Build polished candidate-facing workflows for a fast-growing talent product.'
  },
  {
    id: 'demo-data',
    title: 'Data Analyst',
    company: 'BrightPath Health',
    employerId: 'demo-employer',
    domain: 'Data Analytics',
    location: 'Bengaluru',
    workMode: 'Hybrid',
    employmentType: 'Full-time',
    recruiterEmail: 'talent@brightpath.example',
    requiredSkills: ['SQL', 'Power BI', 'Python'],
    description: 'Turn hiring, operations, and patient engagement data into clear decision support.'
  },
  {
    id: 'demo-cloud',
    title: 'Cloud Support Associate',
    company: 'Atlas Cloud',
    employerId: 'demo-employer',
    domain: 'Cloud Infrastructure',
    location: 'Pune',
    workMode: 'On-site',
    employmentType: 'Contract',
    recruiterEmail: 'jobs@atlas.example',
    requiredSkills: ['AWS', 'Linux', 'Networking'],
    description: 'Help customers resolve production issues and grow into cloud operations ownership.'
  }
];

function getStoredUser() {
  try {
    const token = localStorage.getItem('jobSearchToken');
    const storedUser = JSON.parse(localStorage.getItem('jobSearchUser') || 'null');
    if (!token || !storedUser) {
      localStorage.removeItem('jobSearchToken');
      localStorage.removeItem('jobSearchUser');
      return null;
    }
    return storedUser;
  } catch {
    localStorage.removeItem('jobSearchUser');
    localStorage.removeItem('jobSearchToken');
    return null;
  }
}

function emptyJobFor(user) {
  return {
    title: '',
    company: '',
    employerId: user?.userId || '',
    domain: 'Software Development',
    location: '',
    workMode: 'Remote',
    employmentType: 'Full-time',
    recruiterEmail: user?.email || '',
    requiredSkills: '',
    minimumMatchPercentage: 75,
    description: ''
  };
}

function calculateSkillMatch(requiredSkills = [], candidateSkills = []) {
  const required = requiredSkills.map((skill) => skill.toLowerCase().trim()).filter(Boolean);
  const candidate = new Set(candidateSkills.map((skill) => skill.toLowerCase().trim()).filter(Boolean));
  if (!required.length) {
    return 0;
  }
  const matched = required.filter((skill) => candidate.has(skill));
  return Math.round((matched.length / required.length) * 100);
}

function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => getStoredUser());
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ fullName: '', email: '', password: '', role: 'SEEKER' });
  const [query, setQuery] = useState('');
  const [domain, setDomain] = useState('');
  const [jobs, setJobs] = useState(sampleJobs);
  const [selectedJob, setSelectedJob] = useState(sampleJobs[0]);
  const [jobForm, setJobForm] = useState(() => emptyJobFor(null));
  const [profile, setProfile] = useState({
    headline: 'React developer focused on accessible product experiences',
    domain: 'Software Development',
    location: 'Hyderabad',
    experienceLevel: 'Mid-level',
    summary: 'I build responsive interfaces, collaborate closely with backend teams, and care about measurable user outcomes.',
    resumeUrl: '',
    resumeFileName: '',
    skills: ['React', 'Spring Boot APIs', 'MongoDB', 'UX Systems'],
    experience: ['3 years at product startups', 'Shipped job board search and onboarding flows']
  });
  const [applications, setApplications] = useState([]);
  const [recruiterApplications, setRecruiterApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [scheduleDrafts, setScheduleDrafts] = useState({});
  const [status, setStatus] = useState('Login or register to continue.');

  const isAuthenticated = Boolean(user);
  const isEmployer = user?.role === 'EMPLOYER';
  const visibleJobs = isEmployer
    ? jobs.filter((job) => job.recruiterEmail === user.email || job.employerId === user.userId || job.id?.startsWith('demo'))
    : jobs;

  const matchScore = useMemo(() => calculateSkillMatch(selectedJob.requiredSkills, profile.skills), [profile.skills, selectedJob]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }
    let cancelled = false;
    async function loadDashboardData() {
      try {
        const latestJobs = await api.jobs();
        if (!cancelled && latestJobs.length) {
          setJobs(latestJobs);
          setSelectedJob((current) => latestJobs.find((job) => job.id === current.id) || latestJobs[0]);
        }
      } catch (error) {
        handleSessionError(error);
        setStatus(`Could not load latest jobs: ${error.message}`);
      }

      if (isEmployer) {
        try {
          const [appResults, intResults] = await Promise.all([
            api.recruiterApplicationsById(user.userId).catch((err) => {
              console.warn("Failed to fetch applications by recruiterId, falling back to email:", err);
              return api.recruiterApplications(user.email);
            }),
            api.recruiterInterviews(user.email).catch(() => [])
          ]);
          if (!cancelled) {
            setRecruiterApplications(appResults);
            setInterviews(intResults);
            setStatus(`Loaded ${appResults.length} candidate applications.`);
          }
        } catch (error) {
          if (!cancelled) {
            handleSessionError(error);
            setRecruiterApplications([]);
            setStatus(`Could not load applicants: ${error.message}`);
          }
        }
      } else {
        try {
          const [appResults, intResults] = await Promise.all([
            api.applications(user.userId),
            api.interviews(user.userId).catch(() => [])
          ]);
          if (!cancelled) {
            setApplications(appResults);
            setInterviews(intResults);
          }
        } catch (error) {
          if (!cancelled) {
            handleSessionError(error);
            setStatus(`Could not load your applications: ${error.message}`);
          }
        }
      }
    }
    loadDashboardData();
    const pollInterval = setInterval(loadDashboardData, 30000);
    return () => {
      cancelled = true;
      clearInterval(pollInterval);
    };
  }, [isAuthenticated, isEmployer, user?.email, user?.userId]);

  async function handleAuth(event) {
    event.preventDefault();
    try {
      const action = authMode === 'login' ? api.login : api.register;
      const response = await action(authForm);
      localStorage.setItem('jobSearchToken', response.token);
      localStorage.setItem('jobSearchUser', JSON.stringify(response));
      setUser(response);
      setJobForm(emptyJobFor(response));
      setStatus(`Signed in as ${response.fullName}.`);
      try {
        const latestJobs = await api.jobs();
        setJobs(latestJobs.length ? latestJobs : sampleJobs);
      } catch {
        setJobs(sampleJobs);
      }
      navigate('/dashboard');
    } catch (error) {
      handleSessionError(error);
      setStatus(error.message);
    }
  }

  async function attachResume(event) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    try {
      setStatus(`Uploading ${file.name}...`);
      await api.uploadResume(user.userId, file);
      setProfile({
        ...profile,
        resumeUrl: api.resumeUrl(user.userId),
        resumeFileName: file.name
      });
      setStatus(`${file.name} uploaded successfully.`);
    } catch (error) {
      handleSessionError(error);
      setProfile({
        ...profile,
        resumeUrl: '',
        resumeFileName: ''
      });
      setStatus(`Resume upload failed: ${error.message}. Start profile-service and upload again.`);
    }
  }

  function logout() {
    localStorage.removeItem('jobSearchToken');
    localStorage.removeItem('jobSearchUser');
    setUser(null);
    setAuthMode('login');
    setStatus('Signed out. Use login or register to continue.');
    navigate('/');
  }

  function handleSessionError(error) {
    if (error.message.includes('session expired') || error.message.includes('sign in again')) {
      setUser(null);
      setAuthMode('login');
      navigate('/login');
    }
  }

  async function searchJobs(event) {
    event.preventDefault();
    try {
      const results = await api.jobs({ q: query, domain });
      setJobs(results.length ? results : sampleJobs);
      setSelectedJob(results[0] || sampleJobs[0]);
      setStatus(`Found ${results.length} matching job listings.`);
    } catch {
      const searchText = `${query} ${domain}`.trim().toLowerCase();
      const filtered = sampleJobs.filter((job) =>
        [job.title, job.company, job.domain, job.location].join(' ').toLowerCase().includes(searchText)
      );
      setJobs(filtered.length ? filtered : sampleJobs);
      setStatus('Backend unavailable, showing local demo matches.');
    }
  }

  async function saveProfile() {
    try {
      const saved = await api.saveProfile(user.userId, profile);
      setProfile(saved);
      setStatus('Profile saved and ready to share with recruiters.');
    } catch {
      setStatus('Profile saved locally. Start backend services to persist it.');
    }
  }

  async function submitApplication() {
    if (!profile.resumeUrl) {
      setStatus('Attach your resume before applying.');
      return;
    }
    if (profile.resumeUrl.startsWith('data:')) {
      setStatus('Resume must be uploaded to profile-service before applying. Please attach it again.');
      return;
    }
    const payload = {
      jobId: selectedJob.id,
      candidateId: user.userId,
      candidateName: user.fullName,
      candidateEmail: user.email,
      resumeUrl: profile.resumeUrl,
      coverLetter: profile.summary,
      recruiterEmail: selectedJob.recruiterEmail,
      highlightedSkills: profile.skills
    };
    try {
      const saved = await api.apply(payload);
      setApplications([saved, ...applications]);
      setStatus(`Application sent to ${selectedJob.recruiterEmail}.`);
    } catch (error) {
      handleSessionError(error);
      setStatus(`Application was not saved: ${error.message}`);
    }
  }

  async function createJob(event) {
    event.preventDefault();
    const payload = {
      ...jobForm,
      employerId: user.userId,
      recruiterEmail: user.email,
      requiredSkills: jobForm.requiredSkills.split(',').map((skill) => skill.trim()).filter(Boolean),
      minimumMatchPercentage: Number(jobForm.minimumMatchPercentage)
    };
    try {
      const saved = await api.createJob(payload);
      setJobs([saved, ...jobs]);
      setSelectedJob(saved);
      setStatus('Job vacancy posted for candidates.');
    } catch (error) {
      handleSessionError(error);
      setStatus(`Job vacancy was not saved: ${error.message}`);
      return;
    }
    setJobForm(emptyJobFor(user));
  }

  async function loadRecruiterApplications() {
    try {
      const latestJobs = await api.jobs();
      setJobs(latestJobs.length ? latestJobs : jobs);
      const results = await api.recruiterApplications(user.email);
      setRecruiterApplications(results);
      setStatus(`Loaded ${results.length} candidate applications.`);
    } catch (error) {
      handleSessionError(error);
      setRecruiterApplications([]);
      setStatus(`Could not load applicants: ${error.message}`);
    }
  }

  async function updateApplicationStatus(application, status) {
    try {
      const updated = await api.updateApplicationStatus(application.id, status);
      setRecruiterApplications(recruiterApplications.map((item) => item.id === updated.id ? updated : item));
      setStatus(status === 'INTERVIEW_SCHEDULED' ? 'Applicant accepted. Interview scheduling is now available.' : 'Applicant rejected.');
    } catch (error) {
      handleSessionError(error);
      setStatus(`Application status was not updated: ${error.message}`);
    }
  }

  async function scheduleInterview(application) {
    if (!application) {
      setStatus('Choose a candidate application before scheduling an interview.');
      return;
    }
    if (application.status !== 'INTERVIEW_SCHEDULED' && application.status !== 'SHORTLISTED') {
      setStatus('Accept the applicant before scheduling an interview.');
      return;
    }
    const draft = scheduleDrafts[application.id] || {};
    if (!draft.interviewDate || !draft.interviewTime) {
      setStatus('Select an interview date and time first.');
      return;
    }
    const payload = {
      applicationId: application.id,
      jobId: application.jobId,
      candidateId: application.candidateId,
      candidateName: application.candidateName,
      candidateEmail: application.candidateEmail,
      recruiterEmail: user.email,
      jobTitle: application.jobTitle || '',
      companyName: application.companyName || '',
      interviewDate: draft.interviewDate,
      interviewTime: draft.interviewTime,
      interviewMode: draft.interviewMode || 'Online',
      meetingLink: draft.meetingLink || '',
      location: draft.location || '',
      instructions: draft.instructions || ''
    };
    try {
      const saved = await api.schedule(payload);
      setInterviews([saved, ...interviews]);
      setRecruiterApplications(recruiterApplications.map((item) =>
        item.id === application.id ? { ...item, status: 'INTERVIEW_SCHEDULED' } : item
      ));
      setStatus('Interview scheduled successfully! Candidate will receive a notification email.');
    } catch (error) {
      if (error.message && (error.message.includes('Failed to fetch') || error.message.includes('NetworkError') || error.message.includes('network error'))) {
        setInterviews([{ ...payload, id: crypto.randomUUID(), status: 'SCHEDULED' }, ...interviews]);
        setStatus('Interview scheduled locally. Backend persistence is ready when services are running.');
      } else {
        setStatus(`Failed to schedule interview: ${error.message}`);
      }
    }
    setScheduleDrafts({ ...scheduleDrafts, [application.id]: { interviewDate: '', interviewTime: '', interviewMode: 'Online', meetingLink: '', location: '', instructions: '' } });
  }

  const appShell = (
    <main className="app-shell">
      <section className="topbar">
        <div className="brand">
          <span className="brand-mark"><BriefcaseBusiness size={22} /></span>
          <div>
            <strong>Job Search Platform</strong>
            <span>{isEmployer ? 'Recruiting, applicants, and interviews' : 'Career search, applications, and interviews'}</span>
          </div>
        </div>
        <div className="user-chip">
          <ShieldCheck size={18} />
          {isAuthenticated ? `${user.fullName} - ${user.role}` : 'Guest'}
          {isAuthenticated && (
            <button className="icon-button" type="button" onClick={logout} title="Sign out"><LogOut size={16} /></button>
          )}
        </div>
      </section>

      <section className="hero-band">
        <div className="hero-copy">
          <span className="eyebrow"><Sparkles size={16} /> {isEmployer ? 'Recruiter workspace' : isAuthenticated ? 'Candidate command center' : 'Career marketplace'}</span>
          <h1>{isEmployer ? 'Post roles, review candidates, and schedule interviews faster.' : 'Find the right role, send stronger applications, and keep interviews moving.'}</h1>
        </div>
        {isAuthenticated ? (
          <section className="session-panel">
            <span>{isEmployer ? 'Recruiter account' : 'Candidate account'}</span>
            <strong>{user.fullName}</strong>
            <button className="ghost-action" type="button" onClick={logout}><LogOut size={18} /> Sign out</button>
          </section>
        ) : (
          <form className="auth-panel" onSubmit={handleAuth}>
            <div className="segmented">
              <button type="button" className={authMode === 'login' ? 'active' : ''} onClick={() => setAuthMode('login')}>Login</button>
              <button type="button" className={authMode === 'register' ? 'active' : ''} onClick={() => setAuthMode('register')}>Register</button>
            </div>
            {authMode === 'register' && (
              <input placeholder="Full name" value={authForm.fullName} onChange={(event) => setAuthForm({ ...authForm, fullName: event.target.value })} />
            )}
            <input placeholder="Email" value={authForm.email} onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })} />
            <input placeholder="Password" type="password" value={authForm.password} onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })} />
            {authMode === 'register' && (
              <select value={authForm.role} onChange={(event) => setAuthForm({ ...authForm, role: event.target.value })}>
                <option>SEEKER</option>
                <option>EMPLOYER</option>
              </select>
            )}
            <button className="primary-action" type="submit"><LogIn size={18} /> Continue</button>
          </form>
        )}
      </section>

      <section className="status-row">{status}</section>

      {!isAuthenticated ? (
        <GuestWorkspace jobs={jobs} selectedJob={selectedJob} setSelectedJob={setSelectedJob} />
      ) : isEmployer ? (
        <EmployerWorkspace
          jobForm={jobForm}
          setJobForm={setJobForm}
          createJob={createJob}
          visibleJobs={visibleJobs}
          selectedJob={selectedJob}
          setSelectedJob={setSelectedJob}
          jobs={jobs}
          applications={recruiterApplications}
          loadApplications={loadRecruiterApplications}
          scheduleInterview={scheduleInterview}
          scheduleDrafts={scheduleDrafts}
          setScheduleDrafts={setScheduleDrafts}
          updateApplicationStatus={updateApplicationStatus}
          interviews={interviews}
        />
      ) : (
        <SeekerWorkspace
          query={query}
          setQuery={setQuery}
          domain={domain}
          setDomain={setDomain}
          jobs={jobs}
          selectedJob={selectedJob}
          setSelectedJob={setSelectedJob}
          searchJobs={searchJobs}
          submitApplication={submitApplication}
          profile={profile}
          setProfile={setProfile}
          attachResume={attachResume}
          saveProfile={saveProfile}
          applications={applications}
          interviews={interviews}
          matchScore={matchScore}
        />
      )}
    </main>
  );

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={!isAuthenticated ? appShell : <Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={isAuthenticated ? appShell : <Navigate to="/login" replace />} />
    </Routes>
  );
}

function GuestWorkspace({ jobs, selectedJob, setSelectedJob }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const slide = carouselCards[activeSlide];

  return (
    <>
      <section className="carousel-band">
        <button className="icon-button" type="button" onClick={() => setActiveSlide((activeSlide + carouselCards.length - 1) % carouselCards.length)} title="Previous slide">
          <ChevronLeft size={18} />
        </button>
        <div>
          <span className="eyebrow"><Sparkles size={16} /> What you can do here</span>
          <h2>{slide.title}</h2>
          <p>{slide.body}</p>
        </div>
        <button className="icon-button" type="button" onClick={() => setActiveSlide((activeSlide + 1) % carouselCards.length)} title="Next slide">
          <ChevronRight size={18} />
        </button>
      </section>

      <section className="workspace-grid">
        <aside className="panel search-panel">
          <div className="panel-title"><Search size={19} /> Explore roles</div>
          <div className="job-list">
            {jobs.map((job) => (
              <button key={job.id} className={`job-row ${selectedJob.id === job.id ? 'selected' : ''}`} onClick={() => setSelectedJob(job)}>
                <strong>{job.title}</strong>
                <span>{job.company} - {job.location}</span>
              </button>
            ))}
          </div>
        </aside>

        <section className="panel job-detail">
          <div className="detail-heading">
            <div>
              <span className="eyebrow"><BriefcaseBusiness size={16} /> Preview</span>
              <h2>{selectedJob.title}</h2>
              <p>{selectedJob.company} - {selectedJob.location} - {selectedJob.workMode}</p>
            </div>
          </div>
          <p className="description">{selectedJob.description}</p>
          <div className="tag-row">
            {(selectedJob.requiredSkills || []).map((skill) => <span key={skill}>{skill}</span>)}
          </div>
          <p className="description">Login or register as a seeker to apply, or register as an employer to post vacancies and manage candidates.</p>
        </section>
      </section>
    </>
  );
}

function EmployerWorkspace({ jobForm, setJobForm, createJob, visibleJobs, selectedJob, setSelectedJob, jobs, applications, loadApplications, scheduleInterview, scheduleDrafts, setScheduleDrafts, updateApplicationStatus, interviews }) {
  function applicationSkillMatch(application) {
    if (application.matchPercentage != null) {
      return application.matchPercentage;
    }
    const job = jobs.find((item) => item.id === application.jobId);
    return calculateSkillMatch(job?.requiredSkills, application.highlightedSkills || []);
  }
  const rankedApplications = [...applications].sort((a, b) =>
    (b.rankingScore ?? b.matchPercentage ?? 0) - (a.rankingScore ?? a.matchPercentage ?? 0)
  );

  return (
    <section className="workspace-grid employer-grid">
      <section className="panel profile-panel">
        <div className="panel-title"><Plus size={19} /> Post job vacancy</div>
        <form className="stack" onSubmit={createJob}>
          <div className="two-col">
            <input required placeholder="Job title" value={jobForm.title} onChange={(event) => setJobForm({ ...jobForm, title: event.target.value })} />
            <input required placeholder="Company" value={jobForm.company} onChange={(event) => setJobForm({ ...jobForm, company: event.target.value })} />
            <select value={jobForm.domain} onChange={(event) => setJobForm({ ...jobForm, domain: event.target.value })}>
              <option>Software Development</option>
              <option>Data Analytics</option>
              <option>Cloud Infrastructure</option>
              <option>Marketing</option>
              <option>Finance</option>
            </select>
            <input required placeholder="Location" value={jobForm.location} onChange={(event) => setJobForm({ ...jobForm, location: event.target.value })} />
            <select value={jobForm.workMode} onChange={(event) => setJobForm({ ...jobForm, workMode: event.target.value })}>
              <option>Remote</option>
              <option>Hybrid</option>
              <option>On-site</option>
            </select>
            <select value={jobForm.employmentType} onChange={(event) => setJobForm({ ...jobForm, employmentType: event.target.value })}>
              <option>Full-time</option>
              <option>Part-time</option>
              <option>Contract</option>
              <option>Internship</option>
            </select>
          </div>
          <input placeholder="Required skills, comma separated" value={jobForm.requiredSkills} onChange={(event) => setJobForm({ ...jobForm, requiredSkills: event.target.value })} />
          <label className="field-label">
            Minimum match percentage
            <input
              required
              type="number"
              min="0"
              max="100"
              value={jobForm.minimumMatchPercentage}
              onChange={(event) => setJobForm({ ...jobForm, minimumMatchPercentage: event.target.value })}
            />
          </label>
          <textarea required placeholder="Job description" value={jobForm.description} onChange={(event) => setJobForm({ ...jobForm, description: event.target.value })} />
          <button className="primary-action" type="submit"><Plus size={18} /> Publish vacancy</button>
        </form>
      </section>

      <section className="panel job-detail">
        <div className="detail-heading">
          <div>
            <span className="eyebrow"><BriefcaseBusiness size={16} /> Open roles</span>
            <h2>{selectedJob.title}</h2>
            <p>{selectedJob.company} - {selectedJob.location} - {selectedJob.workMode}</p>
          </div>
        </div>
        <p className="description">{selectedJob.description}</p>
        <div className="tag-row">
          {(selectedJob.requiredSkills || []).map((skill) => <span key={skill}>{skill}</span>)}
        </div>
        <p className="description">Auto-shortlist threshold: {selectedJob.minimumMatchPercentage ?? 75}%</p>
        <div className="job-list">
          {visibleJobs.map((job) => (
            <button key={job.id} className={`job-row ${selectedJob.id === job.id ? 'selected' : ''}`} onClick={() => setSelectedJob(job)}>
              <strong>{job.title}</strong>
              <span>{job.company} - {job.location}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel activity-panel">
        <div className="panel-title"><UsersRound size={19} /> Candidate applications</div>
        <button className="ghost-action full-width" onClick={loadApplications}>Refresh applicants</button>
        <div className="activity-list">
          {rankedApplications.map((application, index) => (
            <ApplicantCard
              key={application.id}
              application={application}
              matchScore={applicationSkillMatch(application)}
              rank={index + 1}
              scheduleDrafts={scheduleDrafts}
              setScheduleDrafts={setScheduleDrafts}
              updateApplicationStatus={updateApplicationStatus}
              scheduleInterview={scheduleInterview}
            />
          ))}
          {!applications.length && <article className="empty-state">No validated applicants yet. Once a registered candidate applies to one of your jobs, they will appear here.</article>}
        </div>
      </section>

      <section className="panel activity-panel">
        <div className="panel-title"><CalendarClock size={19} /> Scheduled interviews</div>
        <div className="activity-list">
          {interviews.map((item) => (
            <article key={item.id} className="activity-card">
              <strong>{item.candidateName || item.candidateEmail}</strong>
              <span>{item.jobTitle ? `${item.jobTitle} at ${item.companyName}` : item.jobId}</span>
              <span className="status-badge status-scheduled">{item.status}</span>
              <span><strong>Date:</strong> {item.interviewDate} at {item.interviewTime}</span>
              <span><strong>Mode:</strong> {item.interviewMode}{item.interviewMode === 'Online' && item.meetingLink ? ` — ${item.meetingLink}` : ''}{item.interviewMode === 'Offline' && item.location ? ` — ${item.location}` : ''}</span>
            </article>
          ))}
          {!interviews.length && <article className="empty-state">Scheduled interviews will appear here.</article>}
        </div>
      </section>
    </section>
  );
}

function ApplicantCard({ application, matchScore, rank, scheduleDrafts, setScheduleDrafts, updateApplicationStatus, scheduleInterview }) {
  const threshold = application.shortlistingThreshold ?? 75;
  const canSchedule = (application.status === 'SHORTLISTED' || application.status === 'INTERVIEW_SCHEDULED') && matchScore >= 60;
  const draft = scheduleDrafts[application.id] || {};
  const setDraft = (field, value) => setScheduleDrafts({ ...scheduleDrafts, [application.id]: { ...draft, [field]: value } });
  const statusClass = `status-${(application.status || '').toLowerCase().replace('_', '-')}`;

  return (
    <article className="activity-card applicant-card">
      <div className="applicant-header">
        <div>
          <strong>{application.candidateName}</strong>
          <span>{application.candidateEmail}</span>
        </div>
        <span className={`status-badge ${statusClass}`}>{(application.status || '').replace(/_/g, ' ')}</span>
      </div>
      <div className="applicant-meta">
        <span><strong>Role:</strong> {application.jobTitle || application.jobId}</span>
        <span><strong>Company:</strong> {application.companyName || '—'}</span>
        <span><strong>Applied:</strong> {application.submittedAt ? new Date(application.submittedAt).toLocaleDateString() : '—'}</span>
        <span><strong>Rank:</strong> #{rank}</span>
      </div>
      <span className={matchScore >= threshold ? 'match-good' : 'match-low'}>{matchScore}% skill match (threshold {threshold}%)</span>
      <span><strong>Matched:</strong> {(application.matchedSkills || []).join(', ') || 'None'}</span>
      <span><strong>Missing:</strong> {(application.missingSkills || []).join(', ') || 'None'}</span>
      <div className="action-row compact-actions" style={{ marginBottom: '10px' }}>
        {application.resumeUrl && (
          <a className="action-btn-link" href={application.resumeUrl} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', padding: '6px 12px', background: '#f0f3f5', color: '#333', borderRadius: '4px', fontSize: '13px', fontWeight: '600', border: '1px solid #ccc', display: 'inline-flex', alignItems: 'center' }}>
            View Resume
          </a>
        )}
        <button className="primary-action" disabled={application.status === 'SHORTLISTED' || application.status === 'INTERVIEW_SCHEDULED'} onClick={() => updateApplicationStatus(application, 'SHORTLISTED')}>Shortlist</button>
        <button className="danger-action" disabled={application.status === 'REJECTED'} onClick={() => updateApplicationStatus(application, 'REJECTED')}>Reject</button>
      </div>
      {canSchedule && (
        <div className="schedule-form">
          <div className="panel-title"><CalendarClock size={16} /> Schedule Interview</div>
          <div className="two-col">
            <input type="date" value={draft.interviewDate || ''} onChange={(e) => setDraft('interviewDate', e.target.value)} />
            <input type="time" value={draft.interviewTime || ''} onChange={(e) => setDraft('interviewTime', e.target.value)} />
          </div>
          <select value={draft.interviewMode || 'Online'} onChange={(e) => setDraft('interviewMode', e.target.value)}>
            <option>Online</option>
            <option>Offline</option>
          </select>
          {(draft.interviewMode || 'Online') === 'Online' && (
            <input placeholder="Meeting link (e.g. https://meet.google.com/xyz)" value={draft.meetingLink || ''} onChange={(e) => setDraft('meetingLink', e.target.value)} />
          )}
          {draft.interviewMode === 'Offline' && (
            <input placeholder="Interview location / address" value={draft.location || ''} onChange={(e) => setDraft('location', e.target.value)} />
          )}
          <textarea placeholder="Instructions (e.g. Please join 10 minutes early)" value={draft.instructions || ''} onChange={(e) => setDraft('instructions', e.target.value)} />
          <button className="primary-action" onClick={() => scheduleInterview(application)}><CalendarClock size={18} /> Schedule Interview</button>
        </div>
      )}
      {!canSchedule && (application.status === 'SHORTLISTED' || application.status === 'INTERVIEW_SCHEDULED') && (
        <div className="schedule-restriction-notice">
          <CalendarClock size={16} style={{ flexShrink: 0 }} />
          <span>Interview scheduling restricted: candidate skill match ({matchScore}%) must be 60% or higher.</span>
        </div>
      )}
    </article>
  );
}

function SeekerWorkspace({ query, setQuery, domain, setDomain, jobs, selectedJob, setSelectedJob, searchJobs, submitApplication, profile, setProfile, attachResume, saveProfile, applications, interviews, matchScore }) {
  return (
    <section className="workspace-grid">
      <aside className="panel search-panel">
        <div className="panel-title"><Search size={19} /> Search jobs</div>
        <form onSubmit={searchJobs} className="stack">
          <input placeholder="Keyword, company, role" value={query} onChange={(event) => setQuery(event.target.value)} />
          <select value={domain} onChange={(event) => setDomain(event.target.value)}>
            <option value="">All domains</option>
            <option>Software Development</option>
            <option>Data Analytics</option>
            <option>Cloud Infrastructure</option>
            <option>Marketing</option>
            <option>Finance</option>
          </select>
          <button className="primary-action" type="submit"><Search size={18} /> Search</button>
        </form>
        <div className="job-list">
          {jobs.map((job) => (
            <button key={job.id} className={`job-row ${selectedJob.id === job.id ? 'selected' : ''}`} onClick={() => setSelectedJob(job)}>
              <strong>{job.title}</strong>
              <span>{job.company} - {job.location}</span>
            </button>
          ))}
        </div>
      </aside>

      <section className="panel job-detail">
        <div className="detail-heading">
          <div>
            <span className="eyebrow"><BriefcaseBusiness size={16} /> {selectedJob.domain}</span>
            <h2>{selectedJob.title}</h2>
            <p>{selectedJob.company} - {selectedJob.location} - {selectedJob.workMode}</p>
          </div>
          <div className="score">
            <strong>{matchScore}%</strong>
            <span>Skill match</span>
          </div>
        </div>
        <p className="description">{selectedJob.description}</p>
        <div className="tag-row">
          {(selectedJob.requiredSkills || []).map((skill) => <span key={skill}>{skill}</span>)}
        </div>
        <div className="action-row">
          <button className="primary-action" onClick={submitApplication}><Send size={18} /> Apply now</button>
        </div>
      </section>

      <section className="panel profile-panel">
        <div className="panel-title"><UserRound size={19} /> Profile management</div>
        <div className="two-col">
          <input value={profile.headline} onChange={(event) => setProfile({ ...profile, headline: event.target.value })} />
          <input value={profile.domain} onChange={(event) => setProfile({ ...profile, domain: event.target.value })} />
          <input value={profile.location} onChange={(event) => setProfile({ ...profile, location: event.target.value })} />
          <input value={profile.experienceLevel} onChange={(event) => setProfile({ ...profile, experienceLevel: event.target.value })} />
        </div>
        <textarea value={profile.summary} onChange={(event) => setProfile({ ...profile, summary: event.target.value })} />
        <label className="file-upload">
          <span>{profile.resumeFileName || 'Attach resume document'}</span>
          <input type="file" accept=".pdf,.doc,.docx" onChange={attachResume} />
        </label>
        <input value={profile.skills.join(', ')} onChange={(event) => setProfile({ ...profile, skills: event.target.value.split(',').map((skill) => skill.trim()).filter(Boolean) })} />
        <button className="primary-action" onClick={saveProfile}><FileText size={18} /> Save profile</button>
      </section>

      <section className="panel activity-panel">
        <div className="panel-title"><UsersRound size={19} /> My applications</div>
        <div className="activity-list">
          {applications.map((app) => {
            const statusClass = `status-${(app.status || '').toLowerCase().replace('_', '-')}`;
            const interview = interviews.find((i) => i.applicationId === app.id);
            return (
              <article key={app.id} className="activity-card candidate-app-card">
                <div className="applicant-header">
                  <div>
                    <strong>{app.jobTitle || app.jobId}</strong>
                    <span>{app.companyName || '—'}</span>
                  </div>
                  <span className={`status-badge ${statusClass}`}>{(app.status || '').replace(/_/g, ' ')}</span>
                </div>
                <div className="applicant-meta">
                  <span><strong>Applied:</strong> {app.submittedAt ? new Date(app.submittedAt).toLocaleDateString() : '—'}</span>
                  <span><strong>Skill Match:</strong> {app.matchPercentage ?? 0}%</span>
                </div>
                {app.remarks && <div className="remarks-box"><strong>Recruiter Remarks:</strong> {app.remarks}</div>}
                {interview && (
                  <div className="interview-details-box">
                    <strong>🗓 Interview Scheduled</strong>
                    <span>{interview.interviewDate} at {interview.interviewTime}</span>
                    <span>Mode: {interview.interviewMode}{interview.interviewMode === 'Offline' && interview.location ? ` — ${interview.location}` : ''}</span>
                    {interview.interviewMode === 'Online' && interview.meetingLink && <a href={interview.meetingLink} target="_blank" rel="noreferrer" className="resume-link">🔗 Join Meeting</a>}
                    {interview.instructions && <span><strong>Instructions:</strong> {interview.instructions}</span>}
                  </div>
                )}
              </article>
            );
          })}
          {!applications.length && (
            <article className="empty-state">Your submitted applications will appear here once you apply for jobs.</article>
          )}
        </div>
      </section>

      <section className="panel activity-panel">
        <div className="panel-title"><CalendarClock size={19} /> Scheduled interviews</div>
        <div className="activity-list">
          {interviews.map((item) => (
            <article key={item.id} className="activity-card interview-card">
              <div className="applicant-header">
                <div>
                  <strong>{item.jobTitle || item.jobId || 'Interview'}</strong>
                  <span>{item.companyName || '—'}</span>
                </div>
                <span className="status-badge status-scheduled">{item.status || 'SCHEDULED'}</span>
              </div>
              <div className="interview-details-box">
                <strong>🗓 {item.interviewDate} at {item.interviewTime}</strong>
                <span><strong>Mode:</strong> {item.interviewMode}{item.interviewMode === 'Offline' && item.location ? ` — ${item.location}` : ''}</span>
                {item.interviewMode === 'Online' && item.meetingLink && (
                  <a href={item.meetingLink} target="_blank" rel="noreferrer" className="resume-link">🔗 Join Meeting</a>
                )}
                {item.instructions && <span><strong>Instructions:</strong> {item.instructions}</span>}
                {item.recruiterEmail && <span><strong>Recruiter:</strong> {item.recruiterEmail}</span>}
              </div>
            </article>
          ))}
          {!interviews.length && (
            <article className="empty-state">When a recruiter schedules an interview for you, it will appear here. You will also receive an email notification.</article>
          )}
        </div>
      </section>
    </section>
  );
}

export default App;
