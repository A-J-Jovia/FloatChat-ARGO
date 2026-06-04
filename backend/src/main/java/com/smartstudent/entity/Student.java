package com.smartstudent.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "students")
@Data
@EqualsAndHashCode(callSuper = true)
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
public class Student extends User {

    @Column(name = "student_id", unique = true, nullable = false)
    private String studentId;

    @Column(nullable = false)
    private String department;

    @Column(nullable = false)
    private Integer year;

    @Column(nullable = false)
    private Integer semester;

    @Column(nullable = false)
    private String batch;

    @Column
    private Double cgpa;

    @Column(name = "ai_performance_score")
    private Double aiPerformanceScore;

    @Enumerated(EnumType.STRING)
    @Column(name = "placement_status")
    @Builder.Default
    private PlacementStatus placementStatus = PlacementStatus.NOT_ELIGIBLE;

    @Column(name = "resume_url")
    private String resumeUrl;

    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    @Column
    private String phone;

    @Column
    private String address;

    @OneToMany(mappedBy = "student", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Builder.Default
    private List<Skill> skills = new ArrayList<>();

    @OneToMany(mappedBy = "student", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Builder.Default
    private List<Submission> submissions = new ArrayList<>();

    @OneToMany(mappedBy = "student", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Builder.Default
    private List<Mark> marks = new ArrayList<>();

    @OneToMany(mappedBy = "student", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Builder.Default
    private List<PlacementRecord> placementRecords = new ArrayList<>();

    public enum PlacementStatus {
        NOT_ELIGIBLE, ELIGIBLE, PLACED, HIGHER_STUDIES, ENTREPRENEUR
    }
}
