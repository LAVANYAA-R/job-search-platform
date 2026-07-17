package com.jobsearch.applications;

import java.util.List;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;

@Controller
public class ApplicationGraphqlController {
    private final ApplicationService applicationService;

    public ApplicationGraphqlController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @QueryMapping
    List<JobApplication> applicationsByCandidate(@Argument("candidateId") String candidateId) {
        return applicationService.byCandidate(candidateId);
    }

    @QueryMapping
    List<JobApplication> applicationsByRecruiter(@Argument("email") String email) {
        return applicationService.byRecruiter(email);
    }

    @QueryMapping
    List<JobApplication> rankedApplicationsByRecruiter(@Argument("email") String email) {
        return applicationService.rankedByRecruiter(email);
    }

    @QueryMapping
    List<JobApplication> rankedApplicationsByJob(@Argument("jobId") String jobId) {
        return applicationService.rankedByJob(jobId);
    }

    @QueryMapping
    List<JobApplication> shortlistedApplicationsByRecruiter(@Argument("email") String email) {
        return applicationService.shortlistedByRecruiter(email);
    }

    @QueryMapping
    List<JobApplication> applicationsByJob(@Argument("jobId") String jobId) {
        return applicationService.byJob(jobId);
    }

    @QueryMapping
    SkillMatchingService.SkillMatchResult skillMatch(@Argument("requiredSkills") List<String> requiredSkills,
                                                     @Argument("candidateSkills") List<String> candidateSkills) {
        return applicationService.calculateMatch(requiredSkills, candidateSkills);
    }

    @MutationMapping
    JobApplication submitApplication(@Argument("input") JobApplicationInput input) {
        JobApplication application = new JobApplication();
        application.setJobId(input.jobId());
        application.setCandidateId(input.candidateId());
        application.setCandidateName(input.candidateName());
        application.setCandidateEmail(input.candidateEmail());
        application.setResumeUrl(input.resumeUrl());
        application.setCoverLetter(input.coverLetter());
        application.setRecruiterEmail(input.recruiterEmail());
        application.setHighlightedSkills(input.highlightedSkills());
        return applicationService.submit(application);
    }

    @MutationMapping
    JobApplication updateApplicationStatus(@Argument("id") String id, @Argument("status") ApplicationStatus status) {
        return applicationService.updateStatus(id, status);
    }

    record JobApplicationInput(
            String jobId,
            String candidateId,
            String candidateName,
            String candidateEmail,
            String resumeUrl,
            String coverLetter,
            String recruiterEmail,
            List<String> highlightedSkills
    ) {}
}
