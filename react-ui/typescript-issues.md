[9:25:28 AM] Starting compilation in watch mode...

src/routes/admin.ts:24:49 - error TS7006: Parameter 'res' implicitly has an 'any' type.

24   handleAsync(async (req: AuthenticatedRequest, res) => {
                                                   ~~~

src/routes/admin.ts:30:7 - error TS2740: Type 'Query<DocumentData, DocumentData>' is missing the following properties from type 'CollectionReference<DocumentData, DocumentData>': id, parent, path, listDocuments, and 2 more.

30       query = query.where('status', '==', status);
         ~~~~~

src/routes/admin.ts:34:7 - error TS2740: Type 'Query<DocumentData, DocumentData>' is missing the following properties from type 'CollectionReference<DocumentData, DocumentData>': id, parent, path, listDocuments, and 2 more.

34       query = query.where('contentType', '==', contentType);
         ~~~~~

src/routes/admin.ts:38:5 - error TS2740: Type 'Query<DocumentData, DocumentData>' is missing the following properties from type 'CollectionReference<DocumentData, DocumentData>': id, parent, path, listDocuments, and 2 more.

38     query = query.orderBy('reportedAt', 'desc');
       ~~~~~

src/routes/admin.ts:42:5 - error TS2740: Type 'Query<DocumentData, DocumentData>' is missing the following properties from type 'CollectionReference<DocumentData, DocumentData>': id, parent, path, listDocuments, and 2 more.

42     query = query.offset(offset).limit(Number(limit));
       ~~~~~

src/routes/admin.ts:76:49 - error TS7006: Parameter 'res' implicitly has an 'any' type.

76   handleAsync(async (req: AuthenticatedRequest, res) => {
                                                   ~~~

src/routes/admin.ts:167:49 - error TS7006: Parameter 'res' implicitly has an 'any' type.

167   handleAsync(async (req: AuthenticatedRequest, res) => {
                                                    ~~~

src/routes/admin.ts:173:7 - error TS2740: Type 'Query<DocumentData, DocumentData>' is missing the following properties from type 'CollectionReference<DocumentData, DocumentData>': id, parent, path, listDocuments, and 2 more.

173       query = query.where('status', '==', status);
          ~~~~~

src/routes/admin.ts:177:7 - error TS2740: Type 'Query<DocumentData, DocumentData>' is missing the following properties from type 'CollectionReference<DocumentData, DocumentData>': id, parent, path, listDocuments, and 2 more.

177       query = query.where('role', '==', role);
          ~~~~~

src/routes/admin.ts:181:5 - error TS2740: Type 'Query<DocumentData, DocumentData>' is missing the following properties from type 'CollectionReference<DocumentData, DocumentData>': id, parent, path, listDocuments, and 2 more.

181     query = query.orderBy('createdAt', 'desc');
        ~~~~~

src/routes/admin.ts:185:5 - error TS2740: Type 'Query<DocumentData, DocumentData>' is missing the following properties from type 'CollectionReference<DocumentData, DocumentData>': id, parent, path, listDocuments, and 2 more.

185     query = query.offset(offset).limit(Number(limit));
        ~~~~~

src/routes/admin.ts:197:14 - error TS2339: Property 'displayName' does not exist on type '{ id: string; }'.

197         user.displayName?.toLowerCase().includes(searchLower) ||
                 ~~~~~~~~~~~

src/routes/admin.ts:198:14 - error TS2339: Property 'email' does not exist on type '{ id: string; }'.

198         user.email?.toLowerCase().includes(searchLower)
                 ~~~~~

src/routes/admin.ts:223:49 - error TS7006: Parameter 'res' implicitly has an 'any' type.

223   handleAsync(async (req: AuthenticatedRequest, res) => {
                                                    ~~~

src/routes/admin.ts:280:49 - error TS7006: Parameter 'res' implicitly has an 'any' type.

280   handleAsync(async (req: AuthenticatedRequest, res) => {
                                                    ~~~

src/routes/admin.ts:349:49 - error TS7006: Parameter 'res' implicitly has an 'any' type.

349   handleAsync(async (req: AuthenticatedRequest, res) => {
                                                    ~~~

src/routes/admin.ts:355:7 - error TS2740: Type 'Query<DocumentData, DocumentData>' is missing the following properties from type 'CollectionReference<DocumentData, DocumentData>': id, parent, path, listDocuments, and 2 more.

355       query = query.where('adminId', '==', adminId);
          ~~~~~

src/routes/admin.ts:359:7 - error TS2740: Type 'Query<DocumentData, DocumentData>' is missing the following properties from type 'CollectionReference<DocumentData, DocumentData>': id, parent, path, listDocuments, and 2 more.

359       query = query.where('action', '==', action);
          ~~~~~

src/routes/admin.ts:363:5 - error TS2740: Type 'Query<DocumentData, DocumentData>' is missing the following properties from type 'CollectionReference<DocumentData, DocumentData>': id, parent, path, listDocuments, and 2 more.

363     query = query.orderBy('timestamp', 'desc');
        ~~~~~

src/routes/admin.ts:367:5 - error TS2740: Type 'Query<DocumentData, DocumentData>' is missing the following properties from type 'CollectionReference<DocumentData, DocumentData>': id, parent, path, listDocuments, and 2 more.

367     query = query.offset(offset).limit(Number(limit));
        ~~~~~

[9:25:29 AM] Found 20 errors. Watching for file changes.


