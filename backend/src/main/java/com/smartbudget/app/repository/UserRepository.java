package com.smartbudget.app.repository;

import com.smartbudget.app.domain.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findFirstByOrderByIdAsc();

    Optional<User> findByEmail(String email);
}
