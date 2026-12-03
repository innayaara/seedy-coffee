// Diimpor PALING AWAL di setiap file test, mengisi env sebelum aplikasi dimuat.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-123';
process.env.AI_INTERNAL_KEY = 'test-internal-key';
process.env.AI_MOCK = 'true';
process.env.UPLOAD_DIR = './uploads';

// Test integrasi memakai database terpisah (akhiran _test) agar data dev tidak tersentuh.
process.env.DB_NAME = process.env.TEST_DB_NAME || 'seedy_coffee_test';
