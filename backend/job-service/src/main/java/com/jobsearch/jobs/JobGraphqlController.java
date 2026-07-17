package com.jobsearch.jobs;

import java.util.List;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Controller;
import org.springframework.web.server.ResponseStatusException;

@Controller
public class JobGraphqlController {
    private final JobRepository jobs;

    public JobGraphqlController(JobRepository jobs) {
        this.jobs = jobs;
    }

    @QueryMapping
    List<JobListing> jobs(@Argument("q") String q, @Argument("domain") String domain) {
        if (q != null && !q.isBlank()) {
            return jobs.findByTitleContainingIgnoreCaseOrCompanyContainingIgnoreCaseOrDomainContainingIgnoreCase(q, q, q);
        }
        if (domain != null && !domain.isBlank()) {
            return jobs.findByDomainContainingIgnoreCase(domain);
        }
        return jobs.findAll();
    }

    @QueryMapping
    JobListing job(@Argument("id") String id) {
        return jobs.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found"));
    }

    @MutationMapping
    JobListing createJob(@Argument("input") JobListingInput input) {
        JobListing job = new JobListing();
        job.setTitle(input.title());
        job.setCompany(input.company());
        job.setEmployerId(input.employerId());
        job.setDomain(input.domain());
        job.setLocation(input.location());
        job.setWorkMode(input.workMode());
        job.setEmploymentType(input.employmentType());
        job.setDescription(input.description());
        job.setRecruiterEmail(input.recruiterEmail());
        job.setRequiredSkills(input.requiredSkills());
        int threshold = input.minimumMatchPercentage() == null ? 75 : input.minimumMatchPercentage();
        if (threshold < 0 || threshold > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Minimum match percentage must be between 0 and 100");
        }
        job.setMinimumMatchPercentage(threshold);
        return jobs.save(job);
    }

    record JobListingInput(
            String title,
            String company,
            String employerId,
            String domain,
            String location,
            String workMode,
            String employmentType,
            String description,
            String recruiterEmail,
            List<String> requiredSkills,
            Integer minimumMatchPercentage
    ) {}
}
