package com.jobsearch.scheduler;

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

    public boolean sendInterviewEmail(Interview interview) {
        if (interview.getCandidateEmail() == null || interview.getCandidateEmail().isBlank()) {
            log.warn("Skipping interview email because candidate email is missing.");
            return false;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom(fromEmail);
            helper.setTo(interview.getCandidateEmail());
            
            String jobRole = safe(interview.getJobTitle(), "the selected role");
            String companyName = safe(interview.getCompanyName(), "Company");
            helper.setSubject("Interview Scheduled for " + jobRole + " at " + companyName);
            
            String htmlContent = buildInterviewTemplate(interview);
            helper.setText(htmlContent, true);

            mailSender.send(message);
            log.info("Interview email successfully sent to {} via Spring Mail.", interview.getCandidateEmail());
            return true;
        } catch (Exception ex) {
            log.error("Failed to send interview email to {} via Spring Mail: {}", interview.getCandidateEmail(), ex.getMessage(), ex);
            return false;
        }
    }

    private String buildInterviewTemplate(Interview interview) {
        String candidateName = safe(interview.getCandidateName(), "Candidate");
        String companyName = safe(interview.getCompanyName(), "the company");
        String jobRole = safe(interview.getJobTitle(), "the selected role");
        String interviewDate = safe(interview.getInterviewDate(), "To be confirmed");
        String interviewTime = safe(interview.getInterviewTime(), "To be confirmed");
        String interviewMode = safe(interview.getInterviewMode(), "To be confirmed");
        String instructions = safe(interview.getInstructions(), "No additional instructions provided.");

        String locationOrLink;
        if ("Online".equalsIgnoreCase(interviewMode)) {
            String link = safe(interview.getMeetingLink(), "#");
            locationOrLink = """
                    <a href="%s" style="color:#176b87;font-weight:bold">%s</a>
                    """.formatted(link, link);
        } else {
            locationOrLink = safe(interview.getLocation(), "To be confirmed");
        }

        return """
                <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#202124">
                  <div style="background:linear-gradient(135deg,#176b87,#1a8a6a);color:#fff;padding:28px 24px;border-radius:12px 12px 0 0">
                    <h1 style="margin:0;font-size:22px;font-weight:700">Interview Scheduled</h1>
                    <p style="margin:8px 0 0;font-size:14px;opacity:0.9">%s — %s</p>
                  </div>
                  <div style="border:1px solid #d7d2c9;border-top:0;padding:28px 24px;border-radius:0 0 12px 12px;background:#ffffff">
                    <p style="font-size:15px;line-height:1.6">Dear <strong>%s</strong>,</p>
                    <p style="font-size:15px;line-height:1.6">Congratulations!</p>
                    <p style="font-size:15px;line-height:1.6">We are pleased to inform you that you have been shortlisted for the position of
                    <strong>%s</strong> at <strong>%s</strong>.</p>
                    <p style="font-size:15px;line-height:1.6">Based on your qualifications and skill match with our job requirements,
                    we would like to invite you to attend an interview.</p>

                    <div style="background:#f6f9fb;border:1px solid #e4eaed;border-radius:8px;padding:20px;margin:22px 0">
                      <h2 style="margin:0 0 14px;font-size:16px;color:#176b87;text-transform:uppercase;letter-spacing:0.5px">Interview Details</h2>
                      <table style="width:100%%;border-collapse:collapse">
                        <tr>
                          <td style="padding:10px 8px;border-bottom:1px solid #e4eaed;font-weight:600;width:160px;color:#3f494d">Company</td>
                          <td style="padding:10px 8px;border-bottom:1px solid #e4eaed">%s</td>
                        </tr>
                        <tr>
                          <td style="padding:10px 8px;border-bottom:1px solid #e4eaed;font-weight:600;color:#3f494d">Role</td>
                          <td style="padding:10px 8px;border-bottom:1px solid #e4eaed">%s</td>
                        </tr>
                        <tr>
                          <td style="padding:10px 8px;border-bottom:1px solid #e4eaed;font-weight:600;color:#3f494d">Date</td>
                          <td style="padding:10px 8px;border-bottom:1px solid #e4eaed">%s</td>
                        </tr>
                        <tr>
                          <td style="padding:10px 8px;border-bottom:1px solid #e4eaed;font-weight:600;color:#3f494d">Time</td>
                          <td style="padding:10px 8px;border-bottom:1px solid #e4eaed">%s</td>
                        </tr>
                        <tr>
                          <td style="padding:10px 8px;border-bottom:1px solid #e4eaed;font-weight:600;color:#3f494d">Mode</td>
                          <td style="padding:10px 8px;border-bottom:1px solid #e4eaed">%s</td>
                        </tr>
                        <tr>
                          <td style="padding:10px 8px;border-bottom:1px solid #e4eaed;font-weight:600;color:#3f494d">Meeting Link / Location</td>
                          <td style="padding:10px 8px;border-bottom:1px solid #e4eaed">%s</td>
                        </tr>
                      </table>
                    </div>

                    <div style="background:#fff9f0;border:1px solid #f0e0c8;border-radius:8px;padding:16px;margin:18px 0">
                      <p style="margin:0;font-size:14px;font-weight:600;color:#8a6d3b">Additional Instructions</p>
                      <p style="margin:8px 0 0;font-size:14px;line-height:1.5;color:#5a4a2e">%s</p>
                    </div>

                    <p style="font-size:15px;line-height:1.6">Please ensure that you are available at the scheduled time.</p>
                    <p style="font-size:15px;line-height:1.6">We look forward to speaking with you and discussing your potential contribution to our organization.</p>

                    <div style="margin-top:28px;padding-top:18px;border-top:1px solid #e4eaed">
                      <p style="margin:0;font-size:14px;color:#5f6368">Best Regards,</p>
                      <p style="margin:4px 0 0;font-size:14px;font-weight:700">Recruitment Team</p>
                      <p style="margin:2px 0 0;font-size:14px;color:#176b87;font-weight:600">%s</p>
                    </div>
                  </div>
                </div>
                """.formatted(
                jobRole, companyName,
                candidateName,
                jobRole, companyName,
                companyName, jobRole,
                interviewDate, interviewTime, interviewMode,
                locationOrLink,
                instructions,
                companyName
        );
    }

    private String safe(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value;
    }
}
