package com.jobsearch.applications;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class SkillMatchingService {

    public SkillMatchResult calculateMatch(List<String> requiredSkills, List<String> candidateSkills) {
        Map<String, String> required = normalize(requiredSkills);
        Map<String, String> candidate = normalize(candidateSkills);
        if (required.isEmpty()) {
            return new SkillMatchResult(100, new ArrayList<>(), new ArrayList<>());
        }

        List<String> matched = new ArrayList<>();
        List<String> missing = new ArrayList<>();
        required.forEach((normalized, displayName) -> {
            if (candidate.containsKey(normalized)) {
                matched.add(displayName);
            } else {
                missing.add(displayName);
            }
        });

        int percentage = (int) Math.round(((double) matched.size() / required.size()) * 100);

        return new SkillMatchResult(percentage, matched, missing);
    }

    private Map<String, String> normalize(List<String> skills) {
        Map<String, String> normalized = new LinkedHashMap<>();
        if (skills == null) {
            return normalized;
        }
        skills.stream()
                .filter(skill -> skill != null && !skill.isBlank())
                .map(String::trim)
                .forEach(skill -> normalized.putIfAbsent(skill.toLowerCase(Locale.ROOT), skill));
        return normalized;
    }

    public static class SkillMatchResult {
        private final int percentage;
        private final List<String> matchedSkills;
        private final List<String> missingSkills;

        public SkillMatchResult(int percentage, List<String> matchedSkills, List<String> missingSkills) {
            this.percentage = percentage;
            this.matchedSkills = matchedSkills;
            this.missingSkills = missingSkills;
        }

        public int getPercentage() { return percentage; }
        public int getRankingScore() { return percentage; }
        public List<String> getMatchedSkills() { return matchedSkills; }
        public List<String> getMissingSkills() { return missingSkills; }
    }
}
