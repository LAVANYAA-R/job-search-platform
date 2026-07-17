package com.jobsearch.applications;

import feign.FeignException;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ApplicationService {
    private static final Logger log = LoggerFactory.getLogger(ApplicationService.class);

    private final ApplicationRepository applications;
    private final SkillMatchingService skillMatchingService;
    private final EmailService emailService;
    private final JobServiceClient jobServiceClient;
    private final SchedulerServiceClient schedulerServiceClient;

    public ApplicationService(ApplicationRepository applications,
                              SkillMatchingService skillMatchingService,
                              EmailService emailService,
                              JobServiceClient jobServiceClient,
                              SchedulerServiceClient schedulerServiceClient) {
        this.applications = applications;
        this.skillMatchingService = skillMatchingService;
        this.emailService = emailService;
        this.jobServiceClient = jobServiceClient;
        this.schedulerServiceClient = schedulerServiceClient;
    }

    public JobApplication submit(JobApplication request) {
        log.info("Apply job request received: jobId={}, candidateId={}, candidateEmail={}, recruiterEmail={}",
                request.getJobId(), request.getCandidateId(), request.getCandidateEmail(), request.getRecruiterEmail());

        validateApplyRequest(request);
        if (applications.existsByJobIdAndCandidateId(request.getJobId(), request.getCandidateId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You have already applied for this job");
        }

        JobDto job = fetchRequiredJob(request.getJobId());
        if (!StringUtils.hasText(job.getRecruiterEmail())) {
            throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "The job does not have a recruiter email");
        }
        request.setRecruiterEmail(job.getRecruiterEmail());

        // Save recruiter ID from the job
        request.setRecruiterId(job.getEmployerId());
        request.setRecruiter_id(job.getEmployerId());

        // Denormalize job data for faster dashboard reads
        request.setJobTitle(job.getTitle());
        request.setCompanyName(job.getCompany());

        SkillMatchingService.SkillMatchResult match = skillMatchingService.calculateMatch(
                job.getRequiredSkills(),
                request.getHighlightedSkills()
        );
        int threshold = job.getMinimumMatchPercentage() == null ? 75 : job.getMinimumMatchPercentage();
        request.setMatchPercentage(match.getPercentage());
        request.setRankingScore(match.getPercentage());
        request.setShortlistingThreshold(threshold);
        request.setMatchedSkills(match.getMatchedSkills());
        request.setMissingSkills(match.getMissingSkills());
        request.setStatus(ApplicationStatus.APPLIED);
        log.info("Skill match calculated: candidateId={}, jobId={}, match={}%, rankingScore={}, threshold={}, status={}",
                request.getCandidateId(), request.getJobId(), match.getPercentage(), request.getRankingScore(),
                threshold, request.getStatus());

        JobApplication saved = applications.save(request);
        log.info("Application saved: id={}, jobId={}, candidateId={}, recruiterEmail={}, recruiterId={}, status={}",
                saved.getId(), saved.getJobId(), saved.getCandidateId(), saved.getRecruiterEmail(), saved.getRecruiterId(), saved.getStatus());
        return saved;
    }

    public List<JobApplication> byCandidate(String candidateId) {
        log.info("Candidate applications fetch request: candidateId={}", candidateId);
        List<JobApplication> results = applications.findByCandidateIdOrderBySubmittedAtDesc(candidateId);
        log.info("Candidate applications fetch result: candidateId={}, count={}", candidateId, results.size());
        return results;
    }

    public List<JobApplication> byRecruiter(String email) {
        String normalizedEmail = email == null ? "" : email.trim();
        log.info("Recruiter applications fetch request: recruiterEmail={}", normalizedEmail);
        if (!StringUtils.hasText(normalizedEmail)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Recruiter email is required");
        }
        List<JobApplication> results = applications.findByRecruiterEmailIgnoreCaseOrderBySubmittedAtDesc(normalizedEmail);
        log.info("Recruiter applications fetch result: recruiterEmail={}, count={}", normalizedEmail, results.size());
        return results;
    }

    public List<JobApplication> byRecruiterId(String recruiterId) {
        String normalizedId = recruiterId == null ? "" : recruiterId.trim();
        log.info("Recruiter applications by recruiterId request: recruiterId={}", normalizedId);
        if (!StringUtils.hasText(normalizedId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Recruiter ID is required");
        }
        List<JobApplication> results = applications.findByRecruiterIdOrderBySubmittedAtDesc(normalizedId);
        log.info("Recruiter applications by recruiterId result: recruiterId={}, count={}", normalizedId, results.size());
        return results;
    }

    public List<JobApplication> rankedByRecruiter(String email) {
        String normalizedEmail = requireRecruiterEmail(email);
        log.info("Ranked recruiter dashboard fetch request: recruiterEmail={}", normalizedEmail);
        List<JobApplication> results =
                applications.findByRecruiterEmailIgnoreCaseOrderByRankingScoreDescSubmittedAtDesc(normalizedEmail);
        log.info("Ranked recruiter dashboard fetch result: recruiterEmail={}, count={}", normalizedEmail, results.size());
        return results;
    }

    public List<JobApplication> rankedByJob(String jobId) {
        if (!StringUtils.hasText(jobId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Job id is required");
        }
        log.info("Ranked job applications fetch request: jobId={}", jobId);
        return applications.findByJobIdOrderByRankingScoreDescSubmittedAtDesc(jobId.trim());
    }

    public List<JobApplication> byJob(String jobId) {
        if (!StringUtils.hasText(jobId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Job id is required");
        }
        log.info("Job applications fetch request: jobId={}", jobId);
        return applications.findByJobIdOrderBySubmittedAtDesc(jobId.trim());
    }

    public List<JobApplication> shortlistedByRecruiter(String email) {
        String normalizedEmail = requireRecruiterEmail(email);
        return applications.findByRecruiterEmailIgnoreCaseAndStatusOrderByRankingScoreDescSubmittedAtDesc(
                normalizedEmail, ApplicationStatus.SHORTLISTED);
    }

    public SkillMatchingService.SkillMatchResult calculateMatch(List<String> requiredSkills, List<String> candidateSkills) {
        return skillMatchingService.calculateMatch(requiredSkills, candidateSkills);
    }

    public JobApplication getById(String id) {
        log.info("Fetch application by id request: id={}", id);
        return applications.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found"));
    }

    public JobApplication updateStatus(String id, ApplicationStatus status) {
        log.info("Application status update request: id={}, status={}", id, status);
        JobApplication application = applications.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found"));
        if (status == ApplicationStatus.INTERVIEW_SCHEDULED && application.getStatus() != ApplicationStatus.SHORTLISTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Only shortlisted candidates can move to the interview stage");
        }

        // Acceptance (shortlisting) requires >= 50% match percentage
        if (status == ApplicationStatus.SHORTLISTED) {
            if (application.getMatchPercentage() != null && application.getMatchPercentage() < 50) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Cannot accept candidate: Skill match percentage (" + application.getMatchPercentage() + "%) is below the required 50%");
            }
        }

        application.setStatus(status);
        JobApplication saved = applications.save(application);
        log.info("Application status saved: id={}, status={}", saved.getId(), saved.getStatus());

        // Automatically trigger notification email when candidate is accepted/shortlisted
        if (status == ApplicationStatus.SHORTLISTED || status == ApplicationStatus.INTERVIEW_SCHEDULED) {
            sendShortlistEmail(saved, null);
        }

        return saved;
    }

    public JobApplication updateRemarks(String id, String remarks) {
        log.info("Application remarks update request: id={}", id);
        JobApplication application = applications.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found"));
        application.setRemarks(remarks);
        JobApplication saved = applications.save(application);
        log.info("Application remarks saved: id={}, remarks={}", saved.getId(), saved.getRemarks());
        return saved;
    }

    private void validateApplyRequest(JobApplication request) {
        if (!StringUtils.hasText(request.getJobId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Job id is required");
        }
        if (!StringUtils.hasText(request.getCandidateId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Candidate id is required");
        }
        if (!StringUtils.hasText(request.getCandidateEmail())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Candidate email is required");
        }
        if (!StringUtils.hasText(request.getCandidateName())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Candidate name is required");
        }
        if (!StringUtils.hasText(request.getResumeUrl())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Resume upload is mandatory to apply for jobs");
        }
        if (request.getResumeUrl().startsWith("data:")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Resume must be uploaded through profile-service before applying");
        }
        if (request.getResumeUrl().length() > 500) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Resume URL is too large; upload the file through profile-service before applying");
        }
    }

    private JobDto fetchRequiredJob(String jobId) {
        JobDto job = fetchJobSafely(jobId);
        if (job == null) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Job details could not be verified. Ensure job-service is running and the job still exists");
        }
        return job;
    }

    private JobDto fetchJobSafely(String jobId) {
        try {
            JobDto job = jobServiceClient.getJob(jobId);
            if (job == null) {
                log.warn("Job service returned null for jobId={}", jobId);
            } else {
                log.info("Job lookup succeeded: jobId={}, recruiterEmail={}, requiredSkills={}",
                        jobId, job.getRecruiterEmail(), job.getRequiredSkills());
            }
            return job;
        } catch (FeignException ex) {
            log.error("Job service lookup failed for jobId={} with status {}: {}", jobId, ex.status(), ex.getMessage());
            return null;
        } catch (RuntimeException ex) {
            log.error("Unexpected job lookup failure for jobId={}: {}", jobId, ex.getMessage());
            return null;
        }
    }

    private String requireRecruiterEmail(String email) {
        String normalizedEmail = email == null ? "" : email.trim();
        if (!StringUtils.hasText(normalizedEmail)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Recruiter email is required");
        }
        return normalizedEmail;
    }

    private void sendShortlistEmail(JobApplication application, JobDto knownJob) {
        try {
            JobDto job = knownJob == null ? fetchJobSafely(application.getJobId()) : knownJob;
            String companyName = job == null ? "the company" : job.getCompany();
            String jobTitle = job == null ? "the selected role" : job.getTitle();
            String requiredSkills = job == null || job.getRequiredSkills() == null
                    ? "Not provided"
                    : String.join(", ", job.getRequiredSkills());
            
            // Check if interview info is available
            String interviewInfo = "";
            try {
                InterviewDto interview = schedulerServiceClient.getInterviewByApplication(application.getId());
                if (interview != null) {
                    StringBuilder sb = new StringBuilder();
                    sb.append("Date: ").append(interview.getInterviewDate());
                    sb.append(" at ").append(interview.getInterviewTime());
                    sb.append(" | Mode: ").append(interview.getInterviewMode());
                    if ("Online".equalsIgnoreCase(interview.getInterviewMode()) && interview.getMeetingLink() != null) {
                        sb.append(" | Link: ").append(interview.getMeetingLink());
                    } else if (interview.getLocation() != null) {
                        sb.append(" | Location: ").append(interview.getLocation());
                    }
                    if (interview.getInstructions() != null && !interview.getInstructions().isBlank()) {
                        sb.append(" | Instructions: ").append(interview.getInstructions());
                    }
                    interviewInfo = sb.toString();
                }
            } catch (Exception ex) {
                log.warn("Could not fetch interview info from scheduler-service: {}", ex.getMessage());
            }

            emailService.sendShortlistEmail(
                    application.getCandidateEmail(),
                    application.getCandidateName(),
                    companyName,
                    jobTitle,
                    application.getMatchPercentage() == null ? 0 : application.getMatchPercentage(),
                    application.getRecruiterEmail() != null && !application.getRecruiterEmail().isBlank()
                            ? application.getRecruiterEmail() : "recruitment@" + companyName.toLowerCase().replaceAll("[^a-z0-9]", "") + ".com"
            );
        } catch (RuntimeException ex) {
            log.error("Shortlist email failed during status update for applicationId={}: {}",
                    application.getId(), ex.getMessage());
        }
    }
}
