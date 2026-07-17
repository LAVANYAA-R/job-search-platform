package com.jobsearch.applications;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.stereotype.Component;

@FeignClient(name = "scheduler-service", fallbackFactory = SchedulerServiceClient.SchedulerServiceFallbackFactory.class)
public interface SchedulerServiceClient {
    @GetMapping("/api/interviews/application/{applicationId}")
    InterviewDto getInterviewByApplication(@PathVariable("applicationId") String applicationId);

    @Component
    class SchedulerServiceFallbackFactory implements FallbackFactory<SchedulerServiceClient> {
        @Override
        public SchedulerServiceClient create(Throwable cause) {
            return applicationId -> {
                System.err.println("scheduler-service unavailable or interview not found for applicationId: " + applicationId + " - " + cause.getMessage());
                return null;
            };
        }
    }
}
