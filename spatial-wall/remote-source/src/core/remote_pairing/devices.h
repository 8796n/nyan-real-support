// SPDX-License-Identifier: MIT
// Copyright (C) 2026 8796n <info@8796.jp>
#pragma once
#include "pairing.h"
#include <array>
#include <cstdint>
#include <functional>
#include <optional>
#include <string>
#include <string_view>
#include <vector>

namespace nyan {
// The owner serializes calls and persists only records, never issued secrets.
class remote_devices {
public:
    using id = std::array<uint8_t, 16>;
    using bytes32 = std::array<uint8_t, 32>;
    struct record {
        id device;
        bytes32 verifier;
        uint8_t grants;
        std::string label;
        uint64_t last_connected = 0; // Wall-clock seconds of the last authenticated open; 0 = never.
    };
    struct credential {
        id device{};
        bytes32 secret{};
        ~credential();
        credential() = default;
        credential(const credential &) = delete;
        credential &operator=(const credential &) = delete;
        void clear();
        // The caller must keep this value out of URLs, plaintext, logs and UI frames.
        std::string authorization() const;
    };
    using records = std::vector<record>;
    // Atomic persistence, success only after saving, no reentry. Failure disables
    // authentication until an explicit, validated reload; stale .bak is not recovery.
    using persist = std::function<bool(const records &)>;
    static constexpr size_t capacity = 64;

    bool load(records saved);
    bool ready() const { return ready_; }
    const records &saved() const { return records_; }
    bool can_enroll(uint8_t grants, std::string_view label) const;
    bool enroll(uint8_t grants, std::string label, const persist &save, credential &out);
    std::optional<record> authenticate(std::string_view authorization, uint8_t required_grants) const;
    bool revoke(const id &device, const persist &save);
    bool revoke_all(const persist &save);
    // Metadata of an existing device. The credential (id, verifier) never changes.
    // An unchanged value succeeds without saving.
    bool set_grants(const id &device, uint8_t grants, const persist &save);
    bool set_label(const id &device, std::string label, const persist &save);
    bool mark_connected(const id &device, uint64_t seconds, const persist &save);

private:
    bool commit(records next, const persist &save);
    bool update(const id &device, const std::function<bool(record &)> &change, const persist &save);
    records records_;
    bool ready_ = false;
};
} // namespace nyan
