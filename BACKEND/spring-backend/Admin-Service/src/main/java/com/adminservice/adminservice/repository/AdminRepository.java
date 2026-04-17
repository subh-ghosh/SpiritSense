package com.adminservice.adminservice.repository;

import com.adminservice.adminservice.model.Admin;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AdminRepository extends MongoRepository<Admin, String> {
    
    // Custom query method to find an admin by their name
    //Optional<Admin> findByName(String name);
    @Query("{ 'adminUsername' : ?0 }")
    Admin findByAdminUsername(String username);
}