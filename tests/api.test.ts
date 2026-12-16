import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../src/app';
import { prisma } from '../src/config/prisma';

describe('Express Prisma Boilerplate API', () => {
  let adminToken = '';
  let managerToken = '';
  let userToken = '';
  let createdLevelId = '';
  let createdUserId = '';

  beforeAll(async () => {
    const [adminRes, managerRes, userRes] = await Promise.all([
      request(app).post('/api/v1/auth/login').send({
        email: 'admin@example.com',
        password: 'Password@123',
      }),
      request(app).post('/api/v1/auth/login').send({
        email: 'manager@example.com',
        password: 'Password@123',
      }),
      request(app).post('/api/v1/auth/login').send({
        email: 'user@example.com',
        password: 'Password@123',
      }),
    ]);

    expect(adminRes.status).toBe(200);
    expect(managerRes.status).toBe(200);
    expect(userRes.status).toBe(200);

    adminToken = adminRes.body.data.token;
    managerToken = managerRes.body.data.token;
    userToken = userRes.body.data.token;
  });

  afterAll(async () => {
    if (createdUserId) {
      await prisma.user.deleteMany({ where: { id: createdUserId } });
    }
    if (createdLevelId) {
      await prisma.level.deleteMany({ where: { id: createdLevelId } });
    }
    await prisma.user.deleteMany({ where: { email: 'registered@example.com' } });
    await prisma.$disconnect();
  });

  it('returns health check with boilerplate service name and DB status', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.service).toBe('express-mvc-prisma');
    expect(res.body.database).toBe('UP');
  });

  it('returns current authenticated user profile', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe('admin@example.com');
    expect(res.body.data.level.name).toBe('ADMIN');
  });

  it('registers a new user and assigns default USER level', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Registered User',
      email: 'registered@example.com',
      password: 'Password@123',
    });
    expect(res.status).toBe(201);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.level.name).toBe('USER');
  });

  it('creates, lists, and updates a Level', async () => {
    const createRes = await request(app)
      .post('/api/v1/levels')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'SUPERVISOR',
        description: 'Team supervisor level',
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.data.name).toBe('SUPERVISOR');
    createdLevelId = createRes.body.data.id;

    const listRes = await request(app)
      .get('/api/v1/levels')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(listRes.status).toBe(200);
    expect(Array.isArray(listRes.body.data)).toBe(true);

    const updateRes = await request(app)
      .patch(`/api/v1/levels/${createdLevelId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ description: 'Updated supervisor level' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.description).toBe('Updated supervisor level');
  });

  it('creates, edits, assigns level, and deletes a User', async () => {
    const createRes = await request(app)
      .post('/api/v1/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Test Member',
        email: 'member@example.com',
        password: 'Password@123',
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.data.levelId).toBeNull();
    createdUserId = createRes.body.data.id;

    const assignRes = await request(app)
      .patch(`/api/v1/users/${createdUserId}/assign-level`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ levelId: createdLevelId });
    expect(assignRes.status).toBe(200);
    expect(assignRes.body.data.levelId).toBe(createdLevelId);
    expect(assignRes.body.data.level.name).toBe('SUPERVISOR');

    const updateRes = await request(app)
      .put(`/api/v1/users/${createdUserId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Test Member Updated' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.name).toBe('Test Member Updated');

    const deleteRes = await request(app)
      .delete(`/api/v1/users/${createdUserId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body.data.deleted).toBe(true);
    createdUserId = '';

    const deleteLevelRes = await request(app)
      .delete(`/api/v1/levels/${createdLevelId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(deleteLevelRes.status).toBe(200);
    createdLevelId = '';
  });

  it('rejects unauthenticated requests and wrong login credentials with 401', async () => {
    const meRes = await request(app).get('/api/v1/auth/me');
    expect(meRes.status).toBe(401);

    const badLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@example.com',
      password: 'WrongPassword!',
    });
    expect(badLogin.status).toBe(401);
  });

  it('enforces RBAC permissions for USER and MANAGER roles', async () => {
    const userListUsers = await request(app)
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${userToken}`);
    expect(userListUsers.status).toBe(403);

    const managerListUsers = await request(app)
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${managerToken}`);
    expect(managerListUsers.status).toBe(200);
    expect(Array.isArray(managerListUsers.body.data)).toBe(true);

    const managerCreateUser = await request(app)
      .post('/api/v1/users')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        name: 'Blocked',
        email: 'blocked@example.com',
        password: 'Password@123',
      });
    expect(managerCreateUser.status).toBe(403);

    const userCreateLevel = await request(app)
      .post('/api/v1/levels')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'INTERN' });
    expect(userCreateLevel.status).toBe(403);
  });

  it('returns 400 on validation errors and 409 on duplicate registration', async () => {
    const invalidRegister = await request(app).post('/api/v1/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: '123',
    });
    expect(invalidRegister.status).toBe(400);
    expect(invalidRegister.body.success).toBe(false);

    const duplicateRegister = await request(app).post('/api/v1/auth/register').send({
      name: 'Duplicate',
      email: 'admin@example.com',
      password: 'Password@123',
    });
    expect(duplicateRegister.status).toBe(409);
  });

  it('allows authenticated user to change password and log in with new password', async () => {
    const changeRes = await request(app)
      .patch('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        currentPassword: 'Password@123',
        newPassword: 'NewPassword@123',
      });
    expect(changeRes.status).toBe(200);
    expect(changeRes.body.data.changed).toBe(true);

    const newLoginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'user@example.com',
      password: 'NewPassword@123',
    });
    expect(newLoginRes.status).toBe(200);

    // Restore seeded password so test suite remains idempotent
    const restoreRes = await request(app)
      .patch('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${newLoginRes.body.data.token}`)
      .send({
        currentPassword: 'NewPassword@123',
        newPassword: 'Password@123',
      });
    expect(restoreRes.status).toBe(200);
  });

  it('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
