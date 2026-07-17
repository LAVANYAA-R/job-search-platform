package com.jobsearch.scheduler;

import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface InterviewRepository extends MongoRepository<Interview, String> {
    List<Interview> findByCandidateIdOrderByCreatedAtDesc(String candidateId);
    List<Interview> findByRecruiterEmailOrderByCreatedAtDesc(String recruiterEmail);
    Optional<Interview> findByApplicationId(String applicationId);
    List<Interview> findByJobIdOrderByCreatedAtDesc(String jobId);
}
