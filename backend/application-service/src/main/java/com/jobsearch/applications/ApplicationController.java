package com.jobsearch.applications;

import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {
    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    JobApplication submit(@RequestBody JobApplication application) {
        return applicationService.submit(application);
    }

    @GetMapping("/{id}")
    JobApplication getById(@PathVariable("id") String id) {
        return applicationService.getById(id);
    }

    @GetMapping("/user/{candidateId}")
    List<JobApplication> byCandidate(@PathVariable("candidateId") String candidateId) {
        return applicationService.byCandidate(candidateId);
    }

    @GetMapping("/recruiter/{email}")
    List<JobApplication> byRecruiter(@PathVariable("email") String email) {
        return applicationService.byRecruiter(email);
    }

    @GetMapping("/recruiter")
    List<JobApplication> byRecruiterQuery(@RequestParam("email") String email) {
        return applicationService.byRecruiter(email);
    }

    @GetMapping("/recruiter/{email}/ranked")
    List<JobApplication> rankedByRecruiter(@PathVariable("email") String email) {
        return applicationService.rankedByRecruiter(email);
    }

    @GetMapping("/recruiter/{email}/shortlisted")
    List<JobApplication> shortlistedByRecruiter(@PathVariable("email") String email) {
        return applicationService.shortlistedByRecruiter(email);
    }

    @GetMapping("/job/{jobId}/ranked")
    List<JobApplication> rankedByJob(@PathVariable("jobId") String jobId) {
        return applicationService.rankedByJob(jobId);
    }

    /** Fetch all applications for a specific job (used by recruiter dashboard) */
    @GetMapping("/job/{jobId}")
    List<JobApplication> byJob(@PathVariable("jobId") String jobId) {
        return applicationService.byJob(jobId);
    }

    @PostMapping("/match")
    SkillMatchingService.SkillMatchResult match(@RequestBody SkillMatchRequest request) {
        return applicationService.calculateMatch(request.requiredSkills(), request.candidateSkills());
    }

    @org.springframework.web.bind.annotation.RequestMapping(value = "/{id}/status/{status}", method = {org.springframework.web.bind.annotation.RequestMethod.PATCH, org.springframework.web.bind.annotation.RequestMethod.PUT})
    JobApplication updateStatus(@PathVariable("id") String id, @PathVariable("status") ApplicationStatus status) {
        return applicationService.updateStatus(id, status);
    }

    /** Add or update recruiter remarks on an application */
    @org.springframework.web.bind.annotation.RequestMapping(value = "/{id}/remarks", method = {org.springframework.web.bind.annotation.RequestMethod.PATCH, org.springframework.web.bind.annotation.RequestMethod.PUT})
    JobApplication updateRemarks(@PathVariable("id") String id, @org.springframework.web.bind.annotation.RequestBody Map<String, String> body) {
        String remarks = body.getOrDefault("remarks", "");
        return applicationService.updateRemarks(id, remarks);
    }

    record SkillMatchRequest(List<String> requiredSkills, List<String> candidateSkills) {}
}
