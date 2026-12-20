// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract ProofBox {
    struct Document {
        address owner;
        uint256 registeredAt;
        uint256 revokedAt;
        bool exists;
        bool revoked;
    }

    mapping(bytes32 => Document) private documents;

    event DocumentRegistered(bytes32 indexed documentHash, address indexed owner, uint256 timestamp);

    event DocumentRevoked(bytes32 indexed documentHash, address indexed owner, uint256 timestamp);

    function registerDocument(bytes32 documentHash) external {
        require(documentHash != bytes32(0), "Invalid document hash");

        require(!documents[documentHash].exists, "Document already registered");

        documents[documentHash] = Document({
            owner: msg.sender,
            registeredAt: block.timestamp,
            revokedAt: 0,
            exists: true,
            revoked: false
        });

        emit DocumentRegistered(documentHash, msg.sender, block.timestamp);
    }

    function verifyDocument(bytes32 documentHash) external view returns (bool) {
        Document storage doc = documents[documentHash];

        return doc.exists && !doc.revoked;
    }

    function getDocument(
        bytes32 documentHash
    ) external view returns (address owner, uint256 registeredAt, uint256 revokedAt, bool exists, bool revoked) {
        Document storage doc = documents[documentHash];

        return (doc.owner, doc.registeredAt, doc.revokedAt, doc.exists, doc.revoked);
    }

    function revokeDocument(bytes32 documentHash) external {
        Document storage doc = documents[documentHash];

        require(doc.exists, "Document not found");

        require(doc.owner == msg.sender, "Only document owner");

        require(!doc.revoked, "Document already revoked");

        doc.revoked = true;
        doc.revokedAt = block.timestamp;

        emit DocumentRevoked(documentHash, msg.sender, block.timestamp);
    }
}
