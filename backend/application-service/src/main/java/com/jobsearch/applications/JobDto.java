package com.jobsearch.applications;

import java.util.List;

public class JobDto {
    private String id;
    private String title;
    private String company;
    private String recruiterEmail;
    private String employerId;
    private List<String> requiredSkills;
    private Integer minimumMatchPercentage;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }
    public String getRecruiterEmail() { return recruiterEmail; }
    public void setRecruiterEmail(String recruiterEmail) { this.recruiterEmail = recruiterEmail; }
    public String getEmployerId() { return employerId; }
    public void setEmployerId(String employerId) { this.employerId = employerId; }
    public List<String> getRequiredSkills() { return requiredSkills; }
    public void setRequiredSkills(List<String> requiredSkills) { this.requiredSkills = requiredSkills; }
    public Integer getMinimumMatchPercentage() { return minimumMatchPercentage; }
    public void setMinimumMatchPercentage(Integer minimumMatchPercentage) { this.minimumMatchPercentage = minimumMatchPercentage; }
}
