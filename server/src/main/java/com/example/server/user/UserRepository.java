package com.example.server.user;

import java.util.List;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.ResultMap;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import com.example.server.user.model.User;
import com.example.server.user.model.UserRole;
import com.example.server.user.model.dto.ResponseMe;
import com.example.server.user.model.dto.ResponseUser;

@Mapper
public interface UserRepository {
    @Select("SELECT count(*) FROM users WHERE organization_id = #{oid} AND deleted_at IS NULL AND role != 'ADMIN'")
    int selectCountByOrganizationId(String oid);

    @Select("SELECT count(*) FROM users WHERE role = 'COLLECTOR' AND deleted_at IS NULL")
    int selectCollectorCount();

    @Select("""
        INSERT INTO users (
            id, organization_id, email, password, name, role
        )
        SELECT
            #{id}, #{organizationId}, #{email}, #{password}, #{name}, #{role}::user_role
        ON CONFLICT (email) WHERE deleted_at IS NULL DO NOTHING
        RETURNING id
    """)
    String insert(User u);

    @Select("SELECT id, organization_id, email, password, name, role, created_at FROM users WHERE id = #{id} AND deleted_at IS NULL")
    ResponseUser selectById(String id);

    @ResultMap("com.example.server.user.UserRepository.meMap")
    @Select("""
        SELECT
            u.id, u.organization_id, u.email, u.name, u.role, u.created_at,
            o.id AS org_id, o.name AS org_name, o.location AS org_location, o.created_at AS org_created_at
        FROM users u
        LEFT JOIN organizations o ON u.organization_id = o.id
        WHERE u.id = #{uid} AND u.deleted_at IS NULL
    """
    )
    ResponseMe selectMeByUid(String uid);

    @Select("""
        <script>
        SELECT id, organization_id, email, name, role, created_at
        FROM users
        WHERE deleted_at IS NULL
            <if test="oid != null">
            AND organization_id = #{oid}
            </if>
            AND role = #{role}::user_role
        ORDER BY created_at DESC
        LIMIT #{limit} OFFSET #{offset}
        </script>
    """)
    List<ResponseUser> selectLimitedByOrganizationId(
        String oid,
        int limit,
        int offset,
        UserRole role
    );

    @Select("SELECT id, organization_id, email, password, name, role, created_at, deleted_at FROM users WHERE email = #{email} AND deleted_at IS NULL")
    User selectByEmail(String email);

    @Select("""
        SELECT id, organization_id, email, password, name, role, created_at FROM users 
        WHERE organization_id = #{oid} AND deleted_at IS NULL AND role = 'ADMIN'::user_role
    """)
    ResponseUser selectAdminByOrganizationId(String oid);

    @Select("SELECT password FROM users WHERE id = #{id} AND deleted_at IS NULL")
    String selectPasswordById(String id);

    @Update("""
        <script>
        UPDATE users
        <set>
            <if test="email != null">email = #{email},</if>
            <if test="name != null">name = #{name},</if>
        </set>
        WHERE id = #{id} AND deleted_at IS NULL
        AND (
            #{email} IS NULL
            OR NOT EXISTS (
                SELECT 1 FROM users
                WHERE email = #{email}
                AND deleted_at IS NULL
                AND id != #{id}
            )
        )
        </script>
    """)
    int updateByUser(User user);

    // Use these 2 sqls in trasaction when setting up the ADMIN role,
    // there is only one ADMIN allowed in a single organization.
    @Update("""
        UPDATE users SET role = #{role}::user_role WHERE id = #{uid};
    """)
    int updateRoleById(String uid, UserRole role);
    @Update("""
        UPDATE users SET role = 'USER'
        WHERE organization_id = (
            SELECT organization_id
            FROM users
            WHERE id = #{uid}
        ) AND role = 'ADMIN' AND id != #{uid}
    """)
    int updateOldAdminToUser(String uid);

    // @Select("""
    //     UPDATE users SET organization_id = #{oid}
    //     WHERE id = #{uid}
    //         AND deleted_at IS NULL
    //         AND EXISTS (
    //             SELECT 1 FROM organizations WHERE id = #{oid} AND deleted_at IS NULL
    //         )
    //     RETURNING id, organization_id, email, name, role, created_at
    // """)
    // ResponseUser updateOrganizationById(String uid, String oid);

    @Update("UPDATE users SET password = #{password} WHERE id = #{id} AND deleted_at IS NULL")
    int updatePasswordById(String id, String password);

    @Update("UPDATE users SET deleted_at = NOW() WHERE id = #{id} AND deleted_at IS NULL")
    int deleteById(String id);
}