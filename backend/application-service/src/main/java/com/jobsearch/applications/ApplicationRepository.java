package com.jobsearch.applications;

import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ApplicationRepository extends MongoRepository<JobApplication, String> {
    List<JobApplication> findByCandidateIdOrderBySubmittedAtDesc(String candidateId);
    List<JobApplication> findByRecruiterEmailOrderBySubmittedAtDesc(String recruiterEmail);
    List<JobApplication> findByRecruiterEmailIgnoreCaseOrderBySubmittedAtDesc(String recruiterEmail);
    List<JobApplication> findByRecruiterEmailIgnoreCaseOrderByRankingScoreDescSubmittedAtDesc(String recruiterEmail);
    List<JobApplication> findByJobIdOrderByRankingScoreDescSubmittedAtDesc(String jobId);
    List<JobApplication> findByJobIdOrderBySubmittedAtDesc(String jobId);
    List<JobApplication> findByRecruiterEmailIgnoreCaseAndStatusOrderByRankingScoreDescSubmittedAtDesc(
            String recruiterEmail, ApplicationStatus status);
    List<JobApplication> findByRecruiterIdOrderBySubmittedAtDesc(String recruiterId);
    List<JobApplication> findByRecruiterId(String recruiterId);
    boolean existsByJobIdAndCandidateId(String jobId, String candidateId);
}
