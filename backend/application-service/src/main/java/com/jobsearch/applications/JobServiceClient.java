package com.jobsearch.applications;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.stereotype.Component;

@FeignClient(name = "job-service", fallbackFactory = JobServiceClient.JobServiceFallbackFactory.class)
public interface JobServiceClient {
    @GetMapping("/api/jobs/{jobId}")
    JobDto getJob(@PathVariable("jobId") String jobId);

    @Component
    class JobServiceFallbackFactory implements FallbackFactory<JobServiceClient> {
        @Override
        public JobServiceClient create(Throwable cause) {
            return jobId -> {
                System.err.println("job-service unavailable or job not found for id: " + jobId + " - " + cause.getMessage());
                return null;
            };
        }
    }
}
