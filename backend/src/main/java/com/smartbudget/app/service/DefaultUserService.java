package com.smartbudget.app.service;

import com.smartbudget.app.domain.User;
import com.smartbudget.app.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DefaultUserService {

    private final UserRepository userRepository;
    private final CategoryProvisioner categoryProvisioner;
    private final String defaultEmail;
    private final String defaultDisplayName;

    public DefaultUserService(UserRepository userRepository,
                              @Value("${smartbudget.default-user-email:owner@smartbudget.local}") String defaultEmail,
                              @Value("${smartbudget.default-user-name:SmartBudget Owner}") String defaultDisplayName,
                              CategoryProvisioner categoryProvisioner) {
        this.userRepository = userRepository;
        this.defaultEmail = defaultEmail;
        this.defaultDisplayName = defaultDisplayName;
        this.categoryProvisioner = categoryProvisioner;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public User getOrCreateDefaultUser() {
        User user = userRepository.findFirstByOrderByIdAsc()
                .orElseGet(this::createDefaultUser);
        categoryProvisioner.ensureDefaultsFor(user);
        return user;
    }

    private User createDefaultUser() {
        User newUser = new User();
        newUser.setEmail(defaultEmail);
        newUser.setPasswordHash(null);
        newUser.setDisplayName(defaultDisplayName);
        try {
            return userRepository.save(newUser);
        } catch (DataIntegrityViolationException ex) {
            return userRepository.findByEmail(defaultEmail)
                    .orElseThrow(() -> ex);
        }
    }
}
