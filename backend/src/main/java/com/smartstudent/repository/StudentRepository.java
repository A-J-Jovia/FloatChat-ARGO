package com.smartstudent.repository;

import com.smartstudent.entity.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, String> {

    Optional<Student> findByStudentId(String studentId);

    boolean existsByStudentId(String studentId);

    List<Student> findByDepartment(String department);

    List<Student> findByBatch(String batch);

    List<Student> findByPlacementStatus(Student.PlacementStatus status);

    @Query("SELECT s FROM Student s WHERE " +
           "(:department IS NULL OR s.department = :department) AND " +
           "(:batch IS NULL OR s.batch = :batch) AND " +
           "(:placementStatus IS NULL OR s.placementStatus = :placementStatus)")
    Page<Student> findByFilters(
            @Param("department") String department,
            @Param("batch") String batch,
            @Param("placementStatus") Student.PlacementStatus placementStatus,
            Pageable pageable
    );

    @Query("SELECT AVG(s.cgpa) FROM Student s WHERE s.department = :department")
    Double findAverageCgpaByDepartment(@Param("department") String department);

    @Query("SELECT COUNT(s) FROM Student s WHERE s.placementStatus = 'PLACED'")
    Long countPlacedStudents();

    @Query("SELECT s.placementStatus, COUNT(s) FROM Student s GROUP BY s.placementStatus")
    List<Object[]> countByPlacementStatus();
}
