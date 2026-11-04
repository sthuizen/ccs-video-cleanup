# Application rights, dependencies and archive

GitHub reports this repository as **public**, verified on 4 November 2026. Earlier
private-archive wording describes its original setup and does not reflect current
visibility. This sync does not change repository visibility or assign a new licence.
No new open-source licence or blanket redistribution permission has been assigned to
the application. Public access does not grant rights over church branding, recordings
or third-party components; the notices and church-use restrictions below remain.

Version 1.1 reduces bundled dependencies: the installer contains application source, setup scripts and the public-domain World English Bible Protestant text. APT supplies standard system components; the user separately downloads specialist packages/models under upstream terms. See [the component and notice guide](packaging/THIRD_PARTY.md) and [Bible provenance](assets/SOURCE.md). Separating downloads does not waive upstream terms or constitute a complete transitive legal audit.

The 1.0 installer was originally preserved as a private historical archive and is now listed in a published prerelease on this public repository. Its bundled-runtime redistribution review is unfinished. In particular, exact FFmpeg/native-library corresponding-source and licence-notice obligations, model notices and permission to redistribute the church logo were not established. Do not treat the archive as a cleared public binary release. The logo is absent from the tracked source and the 1.1 installer; an operator may import a logo they are authorized to use locally.

Current public visibility does not establish that the legacy bundle's redistribution review has been completed. Resolve source/branding permissions and applicable dependency obligations before further redistribution. No service recordings, transcripts, cookies or private user environments are included in Git. Recordings may carry separate speaker/music rights; the app never publishes them automatically.

## Windows 1.2.0 church edition

At the owner's explicit request, the Windows installer includes the supplied church logo for use by Christ Church Southampton. This permission is scoped to that church use; the logo remains excluded from Git and unrelated public redistribution is not authorized.

The Windows installer bundles application source, Bible text, embedded CPython and a pip bootstrap wheel. CPython's licence and the pip wheel's licence remain included. The NSIS installer notice is included in `packaging/windows/NSIS-NOTICES.txt`. Setup separately downloads hash-pinned binary Python wheels, an immutable FFmpeg build, Deno and the local speech model. Package notices remain in their installed wheel metadata; FFmpeg documentation and model notices are retained under user data. Microsoft's Visual C++ installer is downloaded from Microsoft and publisher-signature checked rather than bundled. See the [Windows component and build guide](packaging/windows/README.md).

Separating downloads does not waive their licences. The application still has no blanket public-distribution licence or complete transitive legal clearance. Windows evaluation ISOs, test account credentials and virtual disks are private test infrastructure and are never release attachments.
