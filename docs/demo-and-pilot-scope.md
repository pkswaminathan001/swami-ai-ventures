# AI Claims Document Intake & Validation — Demo and Pilot Scope

## Status

Planned demonstration. This document does not claim that a production-grade AI/OCR system is complete or publicly available.

## Intended workflow

1. Upload a synthetic sample document.
2. Extract only explicitly labelled information.
3. Return structured fields with source references where possible.
4. Apply deterministic validation rules.
5. Flag missing, conflicting, unreadable, or uncertain values.
6. Route exceptions to a human reviewer.
7. Produce a reviewable output and audit event.

## Demo data rules

- Use fabricated names, addresses, policy numbers, claim references, VIN-like identifiers and incident details.
- Never use HCL, USAA, customer, employee, vendor or other confidential records.
- Never copy real police reports or claim documents into the demo.
- Clearly label all examples as synthetic.
- Do not imply affiliation, endorsement or approval by any employer, insurer or claims platform.

## Technical truthfulness

The existing local prototype has been described as rule-based. Until its source and runtime are inspected and verified, marketing must not claim OCR, LLM extraction, production AI, multi-state document coverage, measured accuracy, or production deployment.

A rule-based demonstration may still show deterministic validation and exception handling. AI/OCR should be added only after data handling, evaluation, failure modes, and operating costs are understood.

## Pilot boundary

A first paid pilot should be limited to one agreed document family and one workflow. Before customer data is used, document:
- permitted data and purpose;
- storage location and retention/deletion period;
- subprocessors and external model providers, if any;
- access controls and authorised reviewers;
- document volumes and quality assumptions;
- extraction fields and validation rules;
- acceptance criteria and error/exception handling;
- support, handover and change-control scope.

No live customer deployment is authorised by this draft.
