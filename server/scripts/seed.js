import dotenv from 'dotenv';
import { getDB, connectMongoDB } from '../db/mongodb.js';

dotenv.config();

async function seed() {
  try {
    await connectMongoDB();
    const db = getDB();

    // Clear existing assignments
    await db.collection('assignments').deleteMany({});
    console.log('✓ Cleared existing assignments');

    // Sample assignments
    const assignments = [
      {
        title: 'Find All Employees',
        description: 'Write a query to select all employees from the employees table.',
        difficulty: 'Easy',
        rules: [
          'Use SELECT to retrieve all columns',
          'No WHERE clause needed'
        ],
        tables: [
          {
            name: 'employees',
            columns: [
              { name: 'id', type: 'INTEGER' },
              { name: 'name', type: 'VARCHAR' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'department', type: 'VARCHAR' },
              { name: 'salary', type: 'DECIMAL' }
            ]
          }
        ],
        sampleData: [
          [
            { id: 1, name: 'Alice Johnson', email: 'alice@example.com', department: 'Engineering', salary: 95000 },
            { id: 2, name: 'Bob Smith', email: 'bob@example.com', department: 'Sales', salary: 65000 },
            { id: 3, name: 'Carol White', email: 'carol@example.com', department: 'Marketing', salary: 75000 }
          ]
        ],
        testQuery: 'SELECT * FROM employees;',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        title: 'Filter Employees by Department',
        description: 'Write a query to find all employees in the "Engineering" department.',
        difficulty: 'Easy',
        rules: [
          'Use WHERE clause to filter by department',
          'Department name is case-sensitive'
        ],
        tables: [
          {
            name: 'employees',
            columns: [
              { name: 'id', type: 'INTEGER' },
              { name: 'name', type: 'VARCHAR' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'department', type: 'VARCHAR' },
              { name: 'salary', type: 'DECIMAL' }
            ]
          }
        ],
        sampleData: [
          [
            { id: 1, name: 'Alice Johnson', email: 'alice@example.com', department: 'Engineering', salary: 95000 },
            { id: 2, name: 'Bob Smith', email: 'bob@example.com', department: 'Sales', salary: 65000 },
            { id: 3, name: 'Carol White', email: 'carol@example.com', department: 'Marketing', salary: 75000 }
          ]
        ],
        testQuery: "SELECT * FROM employees WHERE department = 'Engineering';",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        title: 'Count Employees by Department',
        description: 'Write a query to count how many employees are in each department.',
        difficulty: 'Medium',
        rules: [
          'Use GROUP BY to group by department',
          'Use COUNT() aggregate function',
          'The result should show department name and count'
        ],
        tables: [
          {
            name: 'employees',
            columns: [
              { name: 'id', type: 'INTEGER' },
              { name: 'name', type: 'VARCHAR' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'department', type: 'VARCHAR' },
              { name: 'salary', type: 'DECIMAL' }
            ]
          }
        ],
        sampleData: [
          [
            { id: 1, name: 'Alice Johnson', email: 'alice@example.com', department: 'Engineering', salary: 95000 },
            { id: 2, name: 'Bob Smith', email: 'bob@example.com', department: 'Sales', salary: 65000 },
            { id: 3, name: 'Carol White', email: 'carol@example.com', department: 'Marketing', salary: 75000 },
            { id: 4, name: 'Dave Brown', email: 'dave@example.com', department: 'Engineering', salary: 88000 }
          ]
        ],
        testQuery: 'SELECT department, COUNT(*) FROM employees GROUP BY department;',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        title: 'Find Highest Paid Employee',
        description: 'Write a query to find the employee with the highest salary.',
        difficulty: 'Medium',
        rules: [
          'Use ORDER BY to sort by salary',
          'Use LIMIT to get only the top result',
          'Think about sorting order (ascending vs descending)'
        ],
        tables: [
          {
            name: 'employees',
            columns: [
              { name: 'id', type: 'INTEGER' },
              { name: 'name', type: 'VARCHAR' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'department', type: 'VARCHAR' },
              { name: 'salary', type: 'DECIMAL' }
            ]
          }
        ],
        sampleData: [
          [
            { id: 1, name: 'Alice Johnson', email: 'alice@example.com', department: 'Engineering', salary: 95000 },
            { id: 2, name: 'Bob Smith', email: 'bob@example.com', department: 'Sales', salary: 65000 },
            { id: 3, name: 'Carol White', email: 'carol@example.com', department: 'Marketing', salary: 120000 }
          ]
        ],
        testQuery: 'SELECT * FROM employees ORDER BY salary DESC LIMIT 1;',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        title: 'Average Salary by Department',
        description: 'Calculate the average salary for each department.',
        difficulty: 'Medium',
        rules: [
          'Use AVG() aggregate function',
          'Group results by department',
          'Round to 2 decimal places if needed'
        ],
        tables: [
          {
            name: 'employees',
            columns: [
              { name: 'id', type: 'INTEGER' },
              { name: 'name', type: 'VARCHAR' },
              { name: 'department', type: 'VARCHAR' },
              { name: 'salary', type: 'DECIMAL' }
            ]
          }
        ],
        sampleData: [
          [
            { id: 1, name: 'Alice Johnson', department: 'Engineering', salary: 95000 },
            { id: 2, name: 'Dave Brown', department: 'Engineering', salary: 88000 },
            { id: 3, name: 'Bob Smith', department: 'Sales', salary: 65000 },
            { id: 4, name: 'Carol White', department: 'Marketing', salary: 75000 }
          ]
        ],
        testQuery: 'SELECT department, AVG(salary) FROM employees GROUP BY department;',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        title: 'Join Multiple Tables',
        description: 'Write a query that shows employees and their project assignments.',
        difficulty: 'Hard',
        rules: [
          'Use INNER JOIN to connect employees and assignments',
          'Show employee name and project name',
          'Filter for active projects only'
        ],
        tables: [
          {
            name: 'employees',
            columns: [
              { name: 'id', type: 'INTEGER' },
              { name: 'name', type: 'VARCHAR' }
            ]
          },
          {
            name: 'projects',
            columns: [
              { name: 'id', type: 'INTEGER' },
              { name: 'name', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' }
            ]
          },
          {
            name: 'assignments',
            columns: [
              { name: 'employee_id', type: 'INTEGER' },
              { name: 'project_id', type: 'INTEGER' }
            ]
          }
        ],
        sampleData: [
          [
            { id: 1, name: 'Alice Johnson' },
            { id: 2, name: 'Bob Smith' }
          ],
          [
            { id: 1, name: 'Project Alpha', status: 'active' },
            { id: 2, name: 'Project Beta', status: 'completed' }
          ],
          [
            { employee_id: 1, project_id: 1 },
            { employee_id: 2, project_id: 2 }
          ]
        ],
        testQuery: 'SELECT e.name, p.name FROM employees e INNER JOIN assignments a ON e.id = a.employee_id INNER JOIN projects p ON a.project_id = p.id WHERE p.status = \'active\';',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    // Insert assignments
    const result = await db.collection('assignments').insertMany(assignments);
    console.log(`✓ Seeded ${result.insertedIds.length} assignments`);

    console.log('\nSample assignments created:');
    assignments.forEach((a, idx) => {
      console.log(`${idx + 1}. ${a.title} (${a.difficulty})`);
    });

    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
