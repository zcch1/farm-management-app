package com.example.server.auth;

import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import com.example.server.auth.model.Session;

@Mapper
public interface AuthRepository {
    @Insert("INSERT INTO sessions (id, user_id) VALUES (#{id}, #{userId})")
    void insertSession(Session s);

    @Select("SELECT id, user_id, created_at, expired_at FROM sessions WHERE expired_at IS NOT NULL")
    Session selectSessionById(String sid);

    @Update("UPDATE sessions SET expired_at = now() WHERE id = #{sid}")
    void deleteSession(String sid);

    @Update("UPDATE sessions SET expired_at = now() WHERE user_id = #{uid} AND expired_at IS NULL")
    void deleteSessionByUserId(String uid);
}
