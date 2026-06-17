const axios = require("axios");

const ORM_URL = process.env.ORM_URL || "http://localhost:3009";

// GET all compact discs
exports.getAllCompactDiscs = async (req, res) => {
    try {
        const response = await axios.get(`${ORM_URL}/compactdisc`);
        res.json(response.data);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// POST a new compact disc
exports.createCompactDisc = async (req, res) => {
    try {
        const response = await axios.post(`${ORM_URL}/compactdisc`, req.body);
        res.status(201).json(response.data);
    } catch (err) {
        if (err.response) {
            return res.status(err.response.status).json(err.response.data);
        }
        res.status(500).json({ message: err.message });
    }
};

// DELETE a compact disc by serial
exports.deleteCompactDisc = async (req, res) => {
    try {
        const { serial } = req.body;
        
        if (serial === undefined || serial === null) {
            return res.status(400).json({ message: "Serial number is required in the request body" });
        }

        const serialNumber = parseInt(serial, 10);
        if (isNaN(serialNumber)) {
            return res.status(400).json({ message: "Invalid serial number format" });
        }

        // 1. Verify if CD exists and get its details from backORM
        let cd;
        try {
            const getResponse = await axios.get(`${ORM_URL}/compactdisc/${serialNumber}`);
            cd = getResponse.data;
        } catch (err) {
            if (err.response && err.response.status === 404) {
                return res.status(404).json({ message: "CD not found" });
            }
            throw err;
        }

        // 2. Business rule: If it has a buyer, it cannot be deleted.
        if (cd.buyer === true) {
            return res.status(400).json({ message: "CD cannot be deleted because it has a buyer" });
        }

        // 3. If no buyer (buyer === false), delete the CD via backORM
        await axios.delete(`${ORM_URL}/compactdisc/${serialNumber}`);

        // 4. Return success response
        res.status(200).json({ message: "CD deleted" });

    } catch (err) {
        if (err.response) {
            return res.status(err.response.status).json(err.response.data);
        }
        res.status(500).json({ message: err.message });
    }
};
