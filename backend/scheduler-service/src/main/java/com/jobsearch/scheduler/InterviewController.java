package com.jobsearch.scheduler;

import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/interviews")
public class InterviewController {
    private static final Logger log = LoggerFactory.getLogger(InterviewController.class);

    private final InterviewRepository interviews;
    private final EmailService emailService;
    private final ApplicationServiceClient applicationServiceClient;

    public InterviewController(InterviewRepository interviews,
                               EmailService emailService,
                               ApplicationServiceClient applicationServiceClient) {
        this.interviews = interviews;
        this.emailService = emailService;
        this.applicationServiceClient = applicationServiceClient;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Interview schedule(@RequestBody Interview interview) {
        log.info("Interview schedule request: applicationId={}, candidateId={}, jobId={}",
                interview.getApplicationId(), interview.getCandidateId(), interview.getJobId());

        if (interview.getApplicationId() == null || interview.getApplicationId().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Application ID is required to schedule an interview");
        }

        Map<String, Object> application = null;
        try {
            application = applicationServiceClient.getApplication(interview.getApplicationId());
        } catch (Exception ex) {
            log.error("Failed to fetch application details for ID={}: {}", interview.getApplicationId(), ex.getMessage());
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to verify application details. Please try again.");
        }

        if (application == null || application.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found");
        }

        if (application.containsKey("error")) {
            String errorMsg = (String) application.get("error");
            if ("Application not found".equals(errorMsg)) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found");
            } else {
                throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Verification service unavailable: " + errorMsg);
            }
        }

        Integer matchPercentage = null;
        if (application.get("matchPercentage") != null) {
            matchPercentage = ((Number) application.get("matchPercentage")).intValue();
        } else if (application.get("skillMatchPercentage") != null) {
            matchPercentage = ((Number) application.get("skillMatchPercentage")).intValue();
        } else if (application.get("skill_match_percentage") != null) {
            matchPercentage = ((Number) application.get("skill_match_percentage")).intValue();
        }

        if (matchPercentage == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Application does not have a skill match percentage calculated");
        }

        if (matchPercentage < 60) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Cannot schedule interview: Candidate's skill match percentage (" + matchPercentage + "%) is below the required 60%");
        }

        interview.setStatus(InterviewStatus.SCHEDULED);
        Interview saved = interviews.save(interview);
        log.info("Interview saved: id={}, applicationId={}", saved.getId(), saved.getApplicationId());

        // Update application status to INTERVIEW_SCHEDULED
        if (saved.getApplicationId() != null && !saved.getApplicationId().isBlank()) {
            try {
                applicationServiceClient.updateStatus(saved.getApplicationId(), "INTERVIEW_SCHEDULED");
                log.info("Application status updated to INTERVIEW_SCHEDULED for applicationId={}",
                        saved.getApplicationId());
            } catch (RuntimeException ex) {
                log.error("Failed to update application status for applicationId={}: {}",
                        saved.getApplicationId(), ex.getMessage());
            }
        }

        // Send professional interview notification email
        emailService.sendInterviewEmail(saved);

        return saved;
    }

    @GetMapping("/candidate/{candidateId}")
    List<Interview> byCandidate(@PathVariable("candidateId") String candidateId) {
        return interviews.findByCandidateIdOrderByCreatedAtDesc(candidateId);
    }

    @GetMapping("/recruiter/{email}")
    List<Interview> byRecruiter(@PathVariable("email") String email) {
        return interviews.findByRecruiterEmailOrderByCreatedAtDesc(email);
    }

    @GetMapping("/application/{applicationId}")
    Interview byApplication(@PathVariable("applicationId") String applicationId) {
        return interviews.findByApplicationId(applicationId).orElse(null);
    }

    @GetMapping("/job/{jobId}")
    List<Interview> byJob(@PathVariable("jobId") String jobId) {
        return interviews.findByJobIdOrderByCreatedAtDesc(jobId);
    }

    @PatchMapping("/{id}/status/{status}")
    Interview updateStatus(@PathVariable("id") String id, @PathVariable("status") InterviewStatus status) {
        Interview interview = interviews.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Interview not found"));
        interview.setStatus(status);
        return interviews.save(interview);
    }
}
