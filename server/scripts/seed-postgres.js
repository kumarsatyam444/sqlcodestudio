import dotenv from 'dotenv';
import { getPostgresClient, initPostgres } from '../db/postgres.js';

dotenv.config();

async function seedPostgres() {
  try {
    await initPostgres();
    const client = getPostgresClient();
    
    console.log('🌱 Seeding PostgreSQL with sample data...\n');

    // Create employees table
    console.log('Creating employees table...');
    await client.query(`
      DROP TABLE IF EXISTS employees CASCADE;
      
      CREATE TABLE employees (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        department VARCHAR(100) NOT NULL,
        salary DECIMAL(10, 2) NOT NULL
      );
    `);
    console.log('✓ employees table created');

    // Insert sample data
    console.log('Inserting sample employee data...');
    await client.query(`
      INSERT INTO employees (name, email, department, salary) VALUES
      ('Alice Johnson', 'alice@example.com', 'Engineering', 95000.00),
      ('Bob Smith', 'bob@example.com', 'Sales', 65000.00),
      ('Carol White', 'carol@example.com', 'Marketing', 75000.00),
      ('Dave Brown', 'dave@example.com', 'Engineering', 88000.00),
      ('Eve Davis', 'eve@example.com', 'HR', 70000.00),
      ('Frank Miller', 'frank@example.com', 'Sales', 72000.00),
      ('Grace Lee', 'grace@example.com', 'Engineering', 92000.00),
      ('Henry Wilson', 'henry@example.com', 'Marketing', 73000.00);
    `);
    console.log('✓ Sample data inserted (8 employees)');

    // Create projects table
    console.log('Creating projects table...');
    await client.query(`
      DROP TABLE IF EXISTS projects CASCADE;
      
      CREATE TABLE projects (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        status VARCHAR(50) NOT NULL
      );
    `);
    console.log('✓ projects table created');

    // Insert projects
    console.log('Inserting sample project data...');
    await client.query(`
      INSERT INTO projects (name, status) VALUES
      ('Project Alpha', 'active'),
      ('Project Beta', 'completed'),
      ('Project Gamma', 'active'),
      ('Project Delta', 'pending');
    `);
    console.log('✓ Sample projects inserted (4 projects)');

    // Create assignments table (for employee-project mapping)
    console.log('Creating assignments table...');
    await client.query(`
      DROP TABLE IF EXISTS assignments CASCADE;
      
      CREATE TABLE assignments (
        id SERIAL PRIMARY KEY,
        employee_id INTEGER NOT NULL REFERENCES employees(id),
        project_id INTEGER NOT NULL REFERENCES projects(id)
      );
    `);
    console.log('✓ assignments table created');

    // Insert assignments
    console.log('Inserting sample assignment data...');
    await client.query(`
      INSERT INTO assignments (employee_id, project_id) VALUES
      (1, 1),
      (1, 3),
      (2, 2),
      (3, 1),
      (4, 3),
      (5, 4),
      (6, 1),
      (7, 2);
    `);
    console.log('✓ Sample assignments inserted');

    // Verify
    const result = await client.query('SELECT COUNT(*) as count FROM employees;');
    console.log(`\n✓ PostgreSQL seeding complete!`);
    console.log(`✓ Total employees: ${result.rows[0].count}`);

    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seedPostgres();
