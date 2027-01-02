package com.example.server.auth;

import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import com.example.server.auth.model.AuthContext;
import com.example.server.auth.model.Session;

@Mapper
public interface AuthRepository {
    @Insert("INSERT INTO sessions (id, user_id) VALUES (#{id}, #{userId})")
    void insertSession(Session s);

    @Select("""
        SELECT u.id, u.role FROM users AS u
        RIGHT JOIN sessions AS s
        ON s.user_id = u.id
        WHERE s.id = #{sid} AND expired_at > now()
    """)
    AuthContext selectValidatedAuthContextBySessionId(String sid);

    @Update("UPDATE sessions SET expired_at = now() WHERE id = #{sid} AND expired_at > now()")
    void deleteSession(String sid);

    @Update("UPDATE sessions SET expired_at = now() WHERE user_id = #{uid} AND expired_at > now()")
    void deleteSessionByUserId(String uid);
}
