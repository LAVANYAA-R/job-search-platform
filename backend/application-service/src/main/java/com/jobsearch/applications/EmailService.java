package com.jobsearch.applications;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import jakarta.mail.internet.MimeMessage;

@Service
public class EmailService {
    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final String fromEmail;

    public EmailService(JavaMailSender mailSender,
                        @Value("${app.resend.from-email:onboarding@resend.dev}") String fromEmail) {
        this.mailSender = mailSender;
        this.fromEmail = fromEmail == null || fromEmail.isBlank() ? "onboarding@resend.dev" : fromEmail;
    }

    public boolean sendShortlistEmail(String toEmail, String candidateName, String companyName, String jobRole, int matchPercentage, String companyEmail) {
        if (toEmail == null || toEmail.isBlank()) {
            log.warn("Skipping shortlist email because candidate email is missing.");
            return false;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, false, "UTF-8");
            
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("Congratulations! You are shortlisted for " + jobRole + " at " + companyName);
            
            String textContent = buildShortlistBody(candidateName, companyName, jobRole, matchPercentage, companyEmail);
            helper.setText(textContent, false); // false indicates plain text

            mailSender.send(message);
            log.info("Shortlist email successfully sent to {} via Spring Mail.", toEmail);
            return true;
        } catch (Exception ex) {
            log.error("Failed to send shortlist email to {} via Spring Mail: {}", toEmail, ex.getMessage(), ex);
            return false;
        }
    }

    private String buildShortlistBody(String candidateName, String companyName, String jobRole, int matchPercentage, String companyEmail) {
        return """
                Dear %s,

                Greetings from %s.

                We are pleased to inform you that your application for the position of **%s** has been successfully shortlisted based on your qualifications, skills, and overall profile match with our requirements.

                Your profile achieved a skill match score of **%d%%**, and after careful evaluation, our recruitment team has selected you to proceed to the next stage of the hiring process.

                Application Details:

                * Candidate Name: %s
                * Job Role: %s
                * Company: %s
                * Matching Percentage: %d%%
                * Application Status: Shortlisted

                Our team will contact you shortly regarding the interview schedule and further recruitment procedures.

                We appreciate your interest in joining %s and look forward to interacting with you in the upcoming stages.

                Congratulations once again on being shortlisted.

                Best Regards,

                Recruitment Team
                %s
                %s
                """.formatted(
                safe(candidateName, "Candidate"),
                safe(companyName, "Company"),
                safe(jobRole, "Job Role"),
                matchPercentage,
                safe(candidateName, "Candidate"),
                safe(jobRole, "Job Role"),
                safe(companyName, "Company"),
                matchPercentage,
                safe(companyName, "Company"),
                safe(companyName, "Company"),
                safe(companyEmail, "recruitment@jobportal.com")
        );
    }

    private String safe(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value;
    }
}
