package com.jobsearch.applications;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/recruiter")
public class RecruiterApplicationController {
    private final ApplicationService applicationService;

    public RecruiterApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @GetMapping("/{recruiterId}/applications")
    public List<JobApplication> getApplicationsByRecruiterId(@PathVariable("recruiterId") String recruiterId) {
        return applicationService.byRecruiterId(recruiterId);
    }
}
