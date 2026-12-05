# Architecture overview

The platform has one control plane and one data plane per region.
The control plane stores tenant configuration in Postgres.
Each data plane serves requests for the tenants in its region.
See the [glossary](../glossary.md) for terms.
