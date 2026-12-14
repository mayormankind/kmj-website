// Pure enquiry helpers for the KMJ booking form.
// No DOM access and no network calls in here, so the validation and
// WhatsApp message building can be tested on their own (node --test style
// require works: see the export at the bottom).
(function (root) {
    'use strict';

    var EVENT_TYPE_LABELS = {
        wedding: 'Wedding',
        birthday: 'Birthday',
        corporate: 'Corporate Event',
        anniversary: 'Anniversary',
        'full-menu': 'Full menu request',
        other: 'Other'
    };

    // Local calendar date as YYYY-MM-DD. Using local parts avoids the
    // UTC shift that toISOString() would introduce late at night.
    function todayLocalString(now) {
        var d = now || new Date();
        var month = String(d.getMonth() + 1).padStart(2, '0');
        var day = String(d.getDate()).padStart(2, '0');
        return d.getFullYear() + '-' + month + '-' + day;
    }

    function isRealDateString(value) {
        var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
        if (!match) return false;
        var year = Number(match[1]);
        var month = Number(match[2]);
        var day = Number(match[3]);
        var date = new Date(year, month - 1, day);
        return date.getFullYear() === year &&
            date.getMonth() === month - 1 &&
            date.getDate() === day;
    }

    // "2026-12-20" -> "Sunday, 20 December 2026"
    function formatEventDate(value) {
        if (!isRealDateString(value)) return value || '';
        var parts = value.split('-').map(Number);
        var date = new Date(parts[0], parts[1] - 1, parts[2]);
        return date.toLocaleDateString('en-GB', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    }

    function clean(values) {
        values = values || {};
        return {
            name: String(values.name || '').trim(),
            email: String(values.email || '').trim(),
            phone: String(values.phone || '').trim(),
            eventType: String(values.eventType || '').trim(),
            eventDate: String(values.eventDate || '').trim(),
            guestCount: String(values.guestCount == null ? '' : values.guestCount).trim(),
            dietary: Array.isArray(values.dietary)
                ? values.dietary.map(function (item) { return String(item).trim(); }).filter(Boolean)
                : [],
            dietaryOther: String(values.dietaryOther || '').trim(),
            message: String(values.message || '').trim()
        };
    }

    // Returns { values, errors } where errors maps field name to a plain
    // message. An empty errors object means the enquiry is ready to review.
    // Date and guest count are required for an event, but optional when the
    // visitor is only asking for the full menu. If they fill them in anyway,
    // they still have to be valid.
    function validateEnquiry(input, today) {
        var values = clean(input);
        var errors = {};
        var todayStr = today || todayLocalString();
        var menuOnly = values.eventType === 'full-menu';

        if (!values.name) {
            errors.name = 'Please tell us your name.';
        }

        if (!values.email) {
            errors.email = 'Please add your email address.';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
            errors.email = 'That email address does not look complete. Check it and try again.';
        }

        var phoneDigits = values.phone.replace(/\D/g, '');
        if (!values.phone) {
            errors.phone = 'Please add a phone number we can reach you on.';
        } else if (phoneDigits.length < 7 || phoneDigits.length > 15) {
            errors.phone = 'That phone number does not look right. Check the digits and try again.';
        }

        if (!values.eventType) {
            errors.eventType = 'Please choose the type of event.';
        } else if (!EVENT_TYPE_LABELS[values.eventType]) {
            errors.eventType = 'Please choose the type of event from the list.';
        }

        if (!values.eventDate) {
            if (!menuOnly) {
                errors.eventDate = 'Please pick the date of your event.';
            }
        } else if (!isRealDateString(values.eventDate)) {
            errors.eventDate = 'Please pick a valid date.';
        } else if (values.eventDate < todayStr) {
            errors.eventDate = 'That date has already passed. Please pick a date from today onwards.';
        }

        if (!values.guestCount) {
            if (!menuOnly) {
                errors.guestCount = 'Please tell us roughly how many guests you expect.';
            }
        } else if (!/^\d+$/.test(values.guestCount) ||
            Number(values.guestCount) < 1 ||
            Number(values.guestCount) > 10000) {
            errors.guestCount = 'Guest count should be a whole number between 1 and 10,000.';
        }

        return { values: values, errors: errors };
    }

    function dietarySummary(values) {
        var parts = values.dietary.slice();
        if (values.dietaryOther) parts.push(values.dietaryOther);
        return parts.length ? parts.join(', ') : 'None mentioned';
    }

    // Rows for the in-page summary, in the order a person would read them.
    function summaryRows(input) {
        var values = clean(input);
        var rows = [
            ['Name', values.name],
            ['Email', values.email],
            ['Phone', values.phone],
            ['Event type', EVENT_TYPE_LABELS[values.eventType] || values.eventType]
        ];
        if (values.eventDate) rows.push(['Proposed date', formatEventDate(values.eventDate)]);
        if (values.guestCount) rows.push(['Guests', values.guestCount]);
        rows.push(['Dietary needs', dietarySummary(values)]);
        if (values.message) rows.push(['Message', values.message]);
        return rows;
    }

    // The text that gets prefilled in WhatsApp. The visitor still has to
    // press send there, so nothing is sent by this code.
    function buildWhatsAppMessage(input) {
        var values = clean(input);
        var lines = ['Hello KMJ Catering & Events, I would like to make an enquiry.', ''];
        summaryRows(values).forEach(function (row) {
            lines.push(row[0] + ': ' + row[1]);
        });
        lines.push('', 'Thank you.');
        return lines.join('\n');
    }

    function whatsappUrl(number, input) {
        return 'https://wa.me/' + number + '?text=' + encodeURIComponent(buildWhatsAppMessage(input));
    }

    var api = {
        EVENT_TYPE_LABELS: EVENT_TYPE_LABELS,
        todayLocalString: todayLocalString,
        isRealDateString: isRealDateString,
        formatEventDate: formatEventDate,
        validateEnquiry: validateEnquiry,
        summaryRows: summaryRows,
        buildWhatsAppMessage: buildWhatsAppMessage,
        whatsappUrl: whatsappUrl
    };

    root.KMJEnquiry = api;
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
})(typeof window !== 'undefined' ? window : globalThis);
