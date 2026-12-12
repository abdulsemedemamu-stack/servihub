INSERT INTO service_categories(name,description,starting_price_etb) VALUES
('Computer Repair','Computer troubleshooting and repair',500),('Phone Repair','Phone screen and hardware repair',350),
('Electrical Repair','Home electrical services',400),('Plumbing','Water and pipe repairs',300),
('Home Cleaning','Residential cleaning services',250),('Other Service','Other local services',200)
ON CONFLICT(name) DO NOTHING;
-- Create an administrator manually after registering a user:
-- UPDATE users SET role='admin' WHERE email='your-admin-email@example.com';
