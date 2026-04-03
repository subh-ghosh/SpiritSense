package com.sprintsense.auth.authentication.repository;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.sprintsense.auth.authentication.model.User;

import org.springframework.data.mongodb.repository.MongoRepository;

public interface UserRepository extends MongoRepository<User, String> {
    User findByEmail(String email);
    User findByUserId(String userId);
}
