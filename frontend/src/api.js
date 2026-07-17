const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8082';

async function request(path, options = {}) {
  const token = localStorage.getItem('jobSearchToken');
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });

  if (!response.ok) {
    const message = await response.text();
    if (response.status === 401) {
      localStorage.removeItem('jobSearchToken');
      localStorage.removeItem('jobSearchUser');
      throw new Error('Your session expired or is missing. Please sign in again.');
    }
    try {
      const errorBody = JSON.parse(message);
      throw new Error(errorBody.message || errorBody.error || `Request failed with status ${response.status}`);
    } catch (parseError) {
      if (parseError instanceof SyntaxError) {
        throw new Error(message || `Request failed with status ${response.status}`);
      }
      throw parseError;
    }
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

async function graphql(path, query, variables = {}) {
  const result = await request(path, {
    method: 'POST',
    body: JSON.stringify({ query, variables })
  });

  if (result.errors?.length) {
    throw new Error(result.errors.map((error) => error.message).join(', '));
  }

  return result.data;
}

export const api = {
  resumeUrl: (userId) => `${API_BASE}/api/profiles/${userId}/resume`,
  register: (payload) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  jobs: async (params = {}) => {
    const data = await graphql('/api/jobs/graphql', `
      query Jobs($q: String, $domain: String) {
        jobs(q: $q, domain: $domain) {
          id title company employerId domain location workMode employmentType description recruiterEmail requiredSkills minimumMatchPercentage
        }
      }
    `, params);
    return data.jobs;
  },
  createJob: async (payload) => {
    const data = await graphql('/api/jobs/graphql', `
      mutation CreateJob($input: JobListingInput!) {
        createJob(input: $input) {
          id title company employerId domain location workMode employmentType description recruiterEmail requiredSkills minimumMatchPercentage
        }
      }
    `, { input: payload });
    return data.createJob;
  },
  saveProfile: (userId, payload) => request(`/api/profiles/${userId}`, { method: 'PUT', body: JSON.stringify(payload) }),
  getProfile: (userId) => request(`/api/profiles/${userId}`),
  uploadResume: async (userId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    const token = localStorage.getItem('jobSearchToken');
    const response = await fetch(`${API_BASE}/api/profiles/${userId}/resume`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: formData
    });
    if (!response.ok) {
      const message = await response.text();
      throw new Error(message || `Upload failed with status ${response.status}`);
    }
    return response.text();
  },
  apply: async (payload) => {
    return request('/api/applications', { method: 'POST', body: JSON.stringify(payload) });
  },
  applications: (userId) => request(`/api/applications/user/${userId}`),
  recruiterApplications: async (email) => {
    return request(`/api/applications/recruiter/${encodeURIComponent(email)}/ranked`);
  },
  recruiterApplicationsById: async (recruiterId) => {
    return request(`/api/recruiter/${encodeURIComponent(recruiterId)}/applications`);
  },
  jobApplications: (jobId) => request(`/api/applications/job/${jobId}`),
  matchSkills: (requiredSkills, candidateSkills) => request('/api/applications/match', {
    method: 'POST',
    body: JSON.stringify({ requiredSkills, candidateSkills })
  }),
  updateApplicationStatus: async (id, status) => {
    return request(`/api/applications/${id}/status/${status}`, { method: 'PATCH' });
  },
  updateRemarks: async (id, remarks) => {
    return request(`/api/applications/${id}/remarks`, {
      method: 'PATCH',
      body: JSON.stringify({ remarks })
    });
  },
  schedule: (payload) => request('/api/interviews', { method: 'POST', body: JSON.stringify(payload) }),
  interviews: (candidateId) => request(`/api/interviews/candidate/${candidateId}`),
  recruiterInterviews: (email) => request(`/api/interviews/recruiter/${encodeURIComponent(email)}`),
  interviewByApplication: (applicationId) => request(`/api/interviews/application/${applicationId}`)
};
