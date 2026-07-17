package com.jobsearch.jobs;

import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface JobRepository extends MongoRepository<JobListing, String> {
    List<JobListing> findByTitleContainingIgnoreCaseOrCompanyContainingIgnoreCaseOrDomainContainingIgnoreCase(
            String title, String company, String domain);
    List<JobListing> findByDomainContainingIgnoreCase(String domain);
}
