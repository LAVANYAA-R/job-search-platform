package com.jobsearch.scheduler;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.Map;

@FeignClient(name = "application-service", fallbackFactory = ApplicationServiceClient.ApplicationServiceFallbackFactory.class)
public interface ApplicationServiceClient {

    @org.springframework.web.bind.annotation.PutMapping("/api/applications/{id}/status/{status}")
    Map<String, Object> updateStatus(@PathVariable("id") String applicationId,
                                     @PathVariable("status") String status);

    @GetMapping("/api/applications/{id}")
    Map<String, Object> getApplication(@PathVariable("id") String id);

    @Component
    class ApplicationServiceFallbackFactory implements FallbackFactory<ApplicationServiceClient> {
        @Override
        public ApplicationServiceClient create(Throwable cause) {
            return new ApplicationServiceClient() {
                @Override
                public Map<String, Object> updateStatus(String applicationId, String status) {
                    System.err.println("application-service unavailable for status update: applicationId="
                            + applicationId + ", status=" + status + " - " + cause.getMessage());
                    return Map.of("error", "application-service unavailable");
                }

                @Override
                public Map<String, Object> getApplication(String id) {
                    System.err.println("application-service unavailable for getApplication: id="
                            + id + " - " + cause.getMessage());
                    if (cause instanceof feign.FeignException && ((feign.FeignException) cause).status() == 404) {
                        return Map.of("error", "Application not found");
                    }
                    return Map.of("error", "application-service unavailable");
                }
            };
        }
    }
}
