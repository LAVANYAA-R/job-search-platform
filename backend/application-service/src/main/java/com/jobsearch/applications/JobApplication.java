package com.jobsearch.applications;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

@Document("applications")
public class JobApplication {
    @Id
    private String id;
    private String jobId;
    private String candidateId;
    private String candidateName;
    private String candidateEmail;
    private String resumeUrl;
    private String coverLetter;
    private String recruiterEmail;
    private ApplicationStatus status = ApplicationStatus.APPLIED;
    private List<String> highlightedSkills = new ArrayList<>();
    private Integer matchPercentage;
    private Integer rankingScore;
    private Integer shortlistingThreshold;
    private List<String> matchedSkills = new ArrayList<>();
    private List<String> missingSkills = new ArrayList<>();
    private Instant submittedAt = Instant.now();

    // Denormalized job data for fast dashboard reads
    private String jobTitle;
    private String companyName;

    // Recruiter remarks field
    private String remarks;

    // Recruiter mapping fields (both forms to support all requirements)
    private String recruiterId;
    private String recruiter_id;

    // Additional aliases for database verification & JSON matching
    private String candidate_id;
    private String job_id;
    private Integer skillMatchPercentage;
    private Integer skill_match_percentage;
    private String resume_url;
    private Instant created_at;

    public String getId() { return id; }
    public void setId(String id) {
        this.id = id;
    }

    // Alias for application_id / applicationId
    public String getApplicationId() { return id; }
    public void setApplicationId(String applicationId) { this.id = applicationId; }
    public String getApplication_id() { return id; }
    public void setApplication_id(String application_id) { this.id = application_id; }

    public String getJobId() { return jobId; }
    public void setJobId(String jobId) {
        this.jobId = jobId;
        this.job_id = jobId;
    }
    public String getJob_id() { return job_id != null ? job_id : jobId; }
    public void setJob_id(String job_id) {
        this.job_id = job_id;
        this.jobId = job_id;
    }

    public String getCandidateId() { return candidateId; }
    public void setCandidateId(String candidateId) {
        this.candidateId = candidateId;
        this.candidate_id = candidateId;
    }
    public String getCandidate_id() { return candidate_id != null ? candidate_id : candidateId; }
    public void setCandidate_id(String candidate_id) {
        this.candidate_id = candidate_id;
        this.candidateId = candidate_id;
    }

    public String getCandidateName() { return candidateName; }
    public void setCandidateName(String candidateName) { this.candidateName = candidateName; }
    public String getCandidateEmail() { return candidateEmail; }
    public void setCandidateEmail(String candidateEmail) { this.candidateEmail = candidateEmail; }

    public String getResumeUrl() { return resumeUrl; }
    public void setResumeUrl(String resumeUrl) {
        this.resumeUrl = resumeUrl;
        this.resume_url = resumeUrl;
    }
    public String getResume_url() { return resume_url != null ? resume_url : resumeUrl; }
    public void setResume_url(String resume_url) {
        this.resume_url = resume_url;
        this.resumeUrl = resume_url;
    }

    public String getCoverLetter() { return coverLetter; }
    public void setCoverLetter(String coverLetter) { this.coverLetter = coverLetter; }
    public String getRecruiterEmail() { return recruiterEmail; }
    public void setRecruiterEmail(String recruiterEmail) { this.recruiterEmail = recruiterEmail; }
    public ApplicationStatus getStatus() { return status; }
    public void setStatus(ApplicationStatus status) { this.status = status; }
    public List<String> getHighlightedSkills() { return highlightedSkills; }
    public void setHighlightedSkills(List<String> highlightedSkills) { this.highlightedSkills = highlightedSkills; }

    public Instant getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(Instant submittedAt) {
        this.submittedAt = submittedAt;
        this.created_at = submittedAt;
    }
    public Instant getCreated_at() { return created_at != null ? created_at : submittedAt; }
    public void setCreated_at(Instant created_at) {
        this.created_at = created_at;
        this.submittedAt = created_at;
    }

    public Integer getMatchPercentage() { return matchPercentage; }
    public void setMatchPercentage(Integer matchPercentage) {
        this.matchPercentage = matchPercentage;
        this.skillMatchPercentage = matchPercentage;
        this.skill_match_percentage = matchPercentage;
    }
    public Integer getSkillMatchPercentage() { return skillMatchPercentage != null ? skillMatchPercentage : matchPercentage; }
    public void setSkillMatchPercentage(Integer skillMatchPercentage) {
        this.skillMatchPercentage = skillMatchPercentage;
        this.skill_match_percentage = skillMatchPercentage;
        this.matchPercentage = skillMatchPercentage;
    }
    public Integer getSkill_match_percentage() { return skill_match_percentage != null ? skill_match_percentage : matchPercentage; }
    public void setSkill_match_percentage(Integer skill_match_percentage) {
        this.skill_match_percentage = skill_match_percentage;
        this.skillMatchPercentage = skill_match_percentage;
        this.matchPercentage = skill_match_percentage;
    }

    public Integer getRankingScore() { return rankingScore; }
    public void setRankingScore(Integer rankingScore) { this.rankingScore = rankingScore; }
    public Integer getShortlistingThreshold() { return shortlistingThreshold; }
    public void setShortlistingThreshold(Integer shortlistingThreshold) { this.shortlistingThreshold = shortlistingThreshold; }
    public List<String> getMatchedSkills() { return matchedSkills; }
    public void setMatchedSkills(List<String> matchedSkills) { this.matchedSkills = matchedSkills; }
    public List<String> getMissingSkills() { return missingSkills; }
    public void setMissingSkills(List<String> missingSkills) { this.missingSkills = missingSkills; }
    public String getJobTitle() { return jobTitle; }
    public void setJobTitle(String jobTitle) { this.jobTitle = jobTitle; }
    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }

    public String getRecruiterId() { return recruiterId; }
    public void setRecruiterId(String recruiterId) {
        this.recruiterId = recruiterId;
        this.recruiter_id = recruiterId;
    }
    public String getRecruiter_id() { return recruiter_id != null ? recruiter_id : recruiterId; }
    public void setRecruiter_id(String recruiter_id) {
        this.recruiter_id = recruiter_id;
        this.recruiterId = recruiter_id;
    }
}
