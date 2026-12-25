# Carrgo Broker-Partner Operating Model

## Selected business model

Carrgo starts as a technology and operations-support platform working with existing, independently licensed property brokers. Carrgo itself must not hold itself out as a freight broker or independently arrange transportation for compensation unless and until it has the required authority.

A written agreement with each partner must be reviewed by transportation counsel before the partner is activated. The agreement must identify the actual services, who controls each regulated decision, the compensation arrangement, and each party's responsibilities. A label such as "referral fee", "marketing fee", or "technology fee" does not determine the regulatory result.

## Role boundaries

### Partner broker
- Maintains active FMCSA broker operating authority and required financial security.
- Owns the shipper-broker and broker-carrier contracts.
- Makes and approves carrier selection, rate negotiation, tendering, booking, and broker-side compliance decisions.
- Issues rate confirmations and shipping instructions in its own legal name.
- Invoices the shipper, pays the carrier, manages claims and disputes, and retains required transaction records.
- Supplies Carrgo with the shipment status and settlement data it is contractually permitted to share.

### Carrgo
- Maintains a partner directory and records each partner's legal identity, MC/USDOT identifiers, authority-check date, agreement status, and contacts.
- Provides prospect discovery, CRM, document collection, workflow reminders, shipment visibility, and reporting.
- Routes a prospect or opportunity to a partner for that partner's independent review and acceptance.
- Does not independently select or allocate a carrier, negotiate freight rates, accept a load, sign a rate confirmation, invoice freight, collect freight charges, or promise transportation.
- Does not describe itself as a broker, carrier, or agent unless counsel has approved a specific legal structure and written agreement.

These are conservative product guardrails, not a legal conclusion that every listed software or support activity is exempt.

## 2% compensation configuration

The platform may store a proposed partner compensation schedule, but it must remain inactive until approved in a signed agreement and reviewed by counsel.

Required configurable fields:
- rate_basis: gross_linehaul | gross_freight_revenue | fixed_per_load | other
- rate_percent: default proposal 2.00
- excluded_charges: fuel_surcharge, accessorials, taxes, lumper, detention, layover, tolls, other
- earned_event: partner-defined event (for example, partner receipt of shipper payment)
- payment_terms_days
- minimum_fee and maximum_fee (optional)
- effective_from, effective_to
- agreement_status: draft | legal_review | signed | suspended | expired
- approved_by, approved_at

Do not calculate, invoice, accrue, or pay a fee on a load until the applicable agreement is signed, active, and the partner has confirmed the permitted calculation basis and earning event. Carrgo should display fee estimates as estimates only.

Example math only: if the agreement expressly uses $2,500 of eligible revenue as its base, 2% is $50. This is not a recommended legal fee basis.

## Partner onboarding checklist

1. Collect legal business name, address, authorized contact, MC number, USDOT number, W-9, and signed agreement.
2. Verify broker authority and financial-security status from official FMCSA sources before activation; record timestamp and source.
3. Confirm insurance requirements with the partner and its counsel/insurance contact.
4. Confirm partner-specific operating territory, commodity restrictions, prohibited customers, service hours, and escalation contacts.
5. Confirm which systems and data the partner authorizes Carrgo to access.
6. Complete legal review of the service scope and compensation schedule.
7. Activate only after every required check passes. Recheck authority periodically and suspend new referrals when authority is inactive or a required agreement expires.

FMCSA census/SAFER prospect data is not itself proof of active broker authority or insurance.

## Product requirements

- Partner status lifecycle: prospect -> due_diligence -> legal_review -> active -> suspended/expired.
- Separate partner brokers from motor-carrier prospects and dispatch carriers.
- Every opportunity must have a single assigned partner broker and an auditable assignment history.
- Partner broker must explicitly accept or decline an opportunity; Carrgo must not auto-book it.
- Keep shipper, carrier, broker, and Carrgo roles distinct in every screen and document.
- Store partner agreement version, effective dates, fee schedule, approvals, and audit history.
- Show a clear disclaimer on opportunity and load screens: "Transportation is arranged by the named licensed broker. Carrgo provides software and administrative support."
- No automatic bids, rate negotiations, carrier selection, load acceptance, rate confirmations, freight invoicing, carrier payments, or fee payouts in this phase.
- Keep DAT One and Uber Freight integrations disabled until official access, contractual permissions, and compliant workflows are verified.

## Regulatory references

- 49 CFR 371.2 defines a broker by whether a person, for compensation, arranges or offers to arrange property transportation, and defines the narrow bona fide-agent concept: https://www.law.cornell.edu/cfr/text/49/371.2
- FMCSA's 2023 guidance says merely publishing potential shipper leads is not brokerage by itself if the service is not otherwise involved in the transaction: https://www.federalregister.gov/documents/2023/06/16/2023-13080/definitions-of-broker-and-bona-fide-agents
- FMCSA broker operations overview: https://www.fmcsa.dot.gov/sites/fmcsa.dot.gov/files/docs/small-entity-comp-guide-broker-operations-508.pdf

This document is an engineering policy and product specification, not legal advice. Have a transportation attorney review the exact workflow and compensation agreement before live freight activity.
