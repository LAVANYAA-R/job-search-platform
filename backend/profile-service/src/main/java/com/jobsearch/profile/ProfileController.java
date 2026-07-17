package com.jobsearch.profile;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.core.io.Resource;
import org.springframework.data.mongodb.gridfs.GridFsResource;
import org.springframework.web.server.ResponseStatusException;
import java.io.IOException;

@RestController
@RequestMapping("/api/profiles")
public class ProfileController {
    private final ProfileRepository profiles;
    private final FileStorageService fileStorageService;

    public ProfileController(ProfileRepository profiles, FileStorageService fileStorageService) {
        this.profiles = profiles;
        this.fileStorageService = fileStorageService;
    }

    @GetMapping("/{userId}")
    Profile getProfile(@PathVariable("userId") String userId) {
        return profiles.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Profile not found"));
    }

    @PutMapping("/{userId}")
    Profile saveProfile(@PathVariable("userId") String userId, @RequestBody Profile request) {
        Profile profile = profiles.findByUserId(userId).orElseGet(Profile::new);
        profile.setUserId(userId);
        profile.setHeadline(request.getHeadline());
        profile.setDomain(request.getDomain());
        profile.setLocation(request.getLocation());
        profile.setExperienceLevel(request.getExperienceLevel());
        profile.setSummary(request.getSummary());
        profile.setResumeUrl(request.getResumeUrl());
        profile.setSkills(request.getSkills());
        profile.setExperience(request.getExperience());
        return profiles.save(profile);
    }

    @PostMapping("/{userId}/resume")
    public ResponseEntity<String> uploadResume(@PathVariable("userId") String userId, @RequestParam("file") MultipartFile file) {
        try {
            String fileId = fileStorageService.storeFile(file);
            Profile profile = profiles.findByUserId(userId).orElseGet(Profile::new);
            profile.setUserId(userId);
            profile.setResumeId(fileId);
            profile.setResumeUrl("/api/profiles/" + userId + "/resume"); 
            profiles.save(profile);
            return ResponseEntity.ok(fileId);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage());
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to store file");
        }
    }

    @GetMapping("/{userId}/resume")
    public ResponseEntity<Resource> downloadResume(@PathVariable("userId") String userId) {
        Profile profile = profiles.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Profile not found"));
        
        if (profile.getResumeId() == null) {
            return ResponseEntity.notFound().build();
        }

        GridFsResource resource = fileStorageService.getFile(profile.getResumeId());
        if (resource == null) {
            return ResponseEntity.notFound().build();
        }

        try {
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(resource.getContentType()))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + resource.getFilename() + "\"")
                    .body(resource);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}
