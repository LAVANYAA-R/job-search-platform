package com.jobsearch.jobs;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/jobs")
public class JobController {
    private final JobRepository jobs;

    public JobController(JobRepository jobs) {
        this.jobs = jobs;
    }

    @GetMapping
    List<JobListing> search(@RequestParam(name = "q", required = false) String q,
                            @RequestParam(name = "domain", required = false) String domain) {
        if (q != null && !q.isBlank()) {
            return jobs.findByTitleContainingIgnoreCaseOrCompanyContainingIgnoreCaseOrDomainContainingIgnoreCase(q, q, q);
        }
        if (domain != null && !domain.isBlank()) {
            return jobs.findByDomainContainingIgnoreCase(domain);
        }
        return jobs.findAll();
    }

    @GetMapping("/{id}")
    JobListing get(@PathVariable("id") String id) {
        return jobs.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found"));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    JobListing create(@RequestBody JobListing job) {
        validateThreshold(job);
        return jobs.save(job);
    }

    private void validateThreshold(JobListing job) {
        if (job.getMinimumMatchPercentage() == null) {
            job.setMinimumMatchPercentage(75);
        }
        if (job.getMinimumMatchPercentage() < 0 || job.getMinimumMatchPercentage() > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Minimum match percentage must be between 0 and 100");
        }
    }
}
