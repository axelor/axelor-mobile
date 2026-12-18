---
title: 9.0.0
tags: Changelog
---

## [9.0.31] (2026-12-18)

### @axelor/aos-mobile-core

#### Features

- User: expose the active user and active company through a user provider readable outside React components

#### Fixes

- Custom fields: add and remove values of many-to-many and one-to-many fields
- Custom fields: show the saved values on the screen opened from the header
- Custom fields: load all the pages of the record lists and the names of more than 10 values
- Active timer quick action: hide it for users who cannot write timers
- Custom fields: check required fields on save, support uuid and enum fields and hide fields linked to a Studio model

### @axelor/aos-mobile-ui

#### Fixes

- Keyboard avoiding scroll view: stop the endless redraw of forms on Android when the keyboard is open
- Custom fields: add and remove values of many-to-many and one-to-many fields

### @axelor/aos-mobile-project

#### Fixes

- Custom fields: check required fields on save, support uuid and enum fields and hide fields linked to a Studio model

### @axelor/aos-mobile-quality

#### Fixes

- Control entry: update the progress bar of the card and the details after samples are filled

### @axelor/aos-mobile-hr

#### Fixes

- Expense line form: stop updating the store while the screen renders
- Active timer quick action: hide it for users who cannot write timers

### @axelor/aos-mobile-stock

#### Fixes

- Inventory line: save the description typed when a line is created
- Stock move picking: only count the lines picked by the user in the progress

## [9.0.30] (2026-12-11)

### @axelor/aos-mobile-core

#### Fixes

- Planning view: collapse the calendar to the week of the selected day on iOS
- Code highlighter: do not crash when showing code, such as the offline request details
- Form view: the form tools Add, Reset and Delete work again on a form without changes
- Sessions: the session cards fill the available width after the window size changes, instead of running past the edge of the screen
- Event planning: "Create event" starts the new event on the selected day instead of the 1st of the month; Tour: hide "Create event" on a tour line for users who cannot create events
- Core: quantities and prices use the server's number of decimals as soon as the app is signed in; numbers and booleans saved in the app storage are read back correctly
- Core: no more error at sign-in when the user has no access to a model whose selections come from the server; the web menu order of a session is no longer kept for the next session; a selection override with the add method is kept when the field has no selection yet; plannings list the items of a day by start time
- Stopwatch: show the total hours, minutes and seconds so the timer never goes back to 0 after an hour

<details>
The operation order and ticket stopwatches now use the new translation key `Stopwatch_DurationFormat` (HH:mm:ss). `Stopwatch_TimerFormat` is kept with its old value (mm:ss) for custom apps: its minutes now keep counting after an hour instead of going back to 0. The intervention timer (`Intervention_TimerFormat`) now shows the total hours, minutes and seconds (HH:mm:ss) instead of days and hours, like the total duration of the intervention in the ERP.
</details>

- File input: removing a file no longer deletes it on the server before the record is saved
- Sign in: load the user with its details, so the dashboard and web view menus follow the roles of its group
- Scanner: on Zebra devices, scans are no longer also typed into the focused text field (DataWedge keystroke output is turned off in the app's profile)
- Header menu: stop the endless re-render when no generic actions are passed
- Dates: start new records on the local date and filter by day on the local day instead of the UTC day

### @axelor/aos-mobile-ui

#### Fixes

- Storybook: display the stories again
- Image: show the placeholder on the first display of a record without a picture

### @axelor/aos-mobile-message

#### Fixes

- Message, DMS, HR: the count requests of the header badges and of the day separators no longer load every matching row

### @axelor/aos-mobile-dms

#### Fixes

- DMS: offer document creation when at least one of folder or file creation is allowed, the same way in All documents and on the paperclip
- Message, DMS, HR: the count requests of the header badges and of the day separators no longer load every matching row

### @axelor/aos-mobile-purchase

#### Fixes

- Forms: the intervention note type, intervention question checkbox, purchase supplier, CRM event dates and leave dates fields are locked when the form is read-only

### @axelor/aos-mobile-project

#### Fixes

- Dates: start new records on the local date and filter by day on the local day instead of the UTC day

### @axelor/aos-mobile-intervention

#### Fixes

- Forms: the intervention note type, intervention question checkbox, purchase supplier, CRM event dates and leave dates fields are locked when the form is read-only
- Stopwatch: show the total hours, minutes and seconds so the timer never goes back to 0 after an hour

<details>
The operation order and ticket stopwatches now use the new translation key `Stopwatch_DurationFormat` (HH:mm:ss). `Stopwatch_TimerFormat` is kept with its old value (mm:ss) for custom apps: its minutes now keep counting after an hour instead of going back to 0. The intervention timer (`Intervention_TimerFormat`) now shows the total hours, minutes and seconds (HH:mm:ss) instead of days and hours, like the total duration of the intervention in the ERP.
</details>

- Dates: start new records on the local date and filter by day on the local day instead of the UTC day

### @axelor/aos-mobile-hr

#### Fixes

- Forms: the intervention note type, intervention question checkbox, purchase supplier, CRM event dates and leave dates fields are locked when the form is read-only
- Message, DMS, HR: the count requests of the header badges and of the day separators no longer load every matching row
- Stopwatch: show the total hours, minutes and seconds so the timer never goes back to 0 after an hour

<details>
The operation order and ticket stopwatches now use the new translation key `Stopwatch_DurationFormat` (HH:mm:ss). `Stopwatch_TimerFormat` is kept with its old value (mm:ss) for custom apps: its minutes now keep counting after an hour instead of going back to 0. The intervention timer (`Intervention_TimerFormat`) now shows the total hours, minutes and seconds (HH:mm:ss) instead of days and hours, like the total duration of the intervention in the ERP.
</details>

- Dates: start new records on the local date and filter by day on the local day instead of the UTC day

### @axelor/aos-mobile-helpdesk

#### Fixes

- Stopwatch: show the total hours, minutes and seconds so the timer never goes back to 0 after an hour

<details>
The operation order and ticket stopwatches now use the new translation key `Stopwatch_DurationFormat` (HH:mm:ss). `Stopwatch_TimerFormat` is kept with its old value (mm:ss) for custom apps: its minutes now keep counting after an hour instead of going back to 0. The intervention timer (`Intervention_TimerFormat`) now shows the total hours, minutes and seconds (HH:mm:ss) instead of days and hours, like the total duration of the intervention in the ERP.
</details>

### @axelor/aos-mobile-crm

#### Features

- Client addresses: when addresses are shared between partners, link an existing address to a partner; the add button follows the same rights as the web form

#### Fixes

- Event planning: "Create event" starts the new event on the selected day instead of the 1st of the month; Tour: hide "Create event" on a tour line for users who cannot create events
- Forms: the intervention note type, intervention question checkbox, purchase supplier, CRM event dates and leave dates fields are locked when the form is read-only

### @axelor/aos-mobile-manufacturing

#### Fixes

- Stopwatch: show the total hours, minutes and seconds so the timer never goes back to 0 after an hour

<details>
The operation order and ticket stopwatches now use the new translation key `Stopwatch_DurationFormat` (HH:mm:ss). `Stopwatch_TimerFormat` is kept with its old value (mm:ss) for custom apps: its minutes now keep counting after an hour instead of going back to 0. The intervention timer (`Intervention_TimerFormat`) now shows the total hours, minutes and seconds (HH:mm:ss) instead of days and hours, like the total duration of the intervention in the ERP.
</details>

### @axelor/aos-mobile-stock

#### Fixes

- Stock: the "Add line" header action of customer deliveries and supplier arrivals is no longer hidden when the line addition setting is not set

## [9.0.29] (2026-11-26)

### @axelor/aos-mobile-core

#### Fixes

- Add the route to the mobile offline configuration, so the offline package can load it at login

## [9.0.28] (2026-11-26)

### @axelor/aos-mobile-core

#### Fixes

- FormView: show the validation error of the last typed value only
- Forms: disable the floating save button while a required field is empty, as the form buttons already do
- Intervention: ask for confirmation before deleting a note or an equipment picture, and before unlinking or archiving an equipment
- Saved filters: do not crash the list when the user cannot read saved filters
- Sessions: ask for confirmation before removing a saved session

### @axelor/aos-mobile-ui

#### Fixes

- Image: show the placeholder when the picture field is empty

### @axelor/aos-mobile-dms

#### Fixes

- Documents: ask for confirmation before deleting a document

### @axelor/aos-mobile-purchase

#### Fixes

- Purchase request: open the line list of a request without lines to add the first one

### @axelor/aos-mobile-sale

#### Fixes

- Cart: ask for confirmation before emptying the cart or removing a line

### @axelor/aos-mobile-project

#### Fixes

- Checklists: ask for confirmation before deleting an item
- Project tasks: hide the log time action when the project does not track time spent
- Task custom fields: do not crash when the project has no custom field management

### @axelor/aos-mobile-intervention

#### Fixes

- Intervention: ask for confirmation before deleting a note or an equipment picture, and before unlinking or archiving an equipment

### @axelor/aos-mobile-quality

#### Features

- Quality improvement: open the details (header, defects and decisions) from the list, show and search the manufacturing order sequence

### @axelor/aos-mobile-hr

#### Fixes

- HR: ask for confirmation before deleting an expense, an expense line, an empty timesheet or a timer

### @axelor/aos-mobile-crm

#### Fixes

- Contact details: hide the edit and add actions of the address, phones, email and website when the user cannot edit the lead or partner
- Event and opportunity forms: the contact search only lists the contacts of the partner chosen in the form
- Lead form: save the email typed when creating a lead
- Lead form: show the lead email when editing a lead and save its changes
- Partner addresses: hide the edit action of an address when the user cannot edit the partner and its addresses

### @axelor/aos-mobile-manufacturing

#### Fixes

- Finished products: remove the "Add tracking number" button that did nothing when selecting the tracking number
- Waste products: do not pre-fill the quantity of the last viewed waste product when adding a new one
- Waste declaration: refresh the waste product list after adding one
- Waste product: show the unit read-only, as the server always uses the product unit

### @axelor/aos-mobile-stock

#### Fixes

- Logistical forms: ask for confirmation before deleting a packaging or a packaging line

## [9.0.27] (2026-11-20)

### @axelor/aos-mobile-core

#### Fixes

- Translations: fix misspelled, untranslated and missing labels
- Login: translate the copyright and version lines of the login and session screens

### @axelor/aos-mobile-ui

#### Fixes

- Increment: show an unanswered measure question empty instead of 0, and save a cleared value even when the form is saved before leaving the field

<details>
Increment and FormIncrementInput take a new `nullable` prop. With it, an empty value is shown empty, and clearing the field sends null instead of 0. A number field that is emptied now sends its cleared value right away (null, or 0 or its minimum), so a form saved while the field is still being edited keeps the cleared value.
</details>

### @axelor/aos-mobile-message

#### Fixes

- Link files: show the header actions of the documents list

### @axelor/aos-mobile-purchase

#### Fixes

- Purchase request creation: no longer crash when no company is selected
- Purchase request: make the description read-only for users without write access

### @axelor/aos-mobile-sale

#### Fixes

- Translations: fix misspelled, untranslated and missing labels
- Product details: show the variant products action only on products with variants
- Sale: hide the cart line validation without create permission and no longer crash on order details without address
- Cart validation: show "Create new customer" only to users allowed to create partners

### @axelor/aos-mobile-project

#### Fixes

- Project: show the project when logging time from a project and list the activity days newest first

### @axelor/aos-mobile-intervention

#### Fixes

- Intervention: show the caution colour when a guaranteed time deadline is less than 7 days away
- Equipment pictures: translate the upload error message
- Intervention questions: display the question indication as formatted text
- Intervention equipment: open an equipment by tapping its card and always show the Intervention / Customer switch
- Increment: show an unanswered measure question empty instead of 0, and save a cleared value even when the form is saved before leaving the field

<details>
Increment and FormIncrementInput take a new `nullable` prop. With it, an empty value is shown empty, and clearing the field sends null instead of 0. A number field that is emptied now sends its cleared value right away (null, or 0 or its minimum), so a form saved while the field is still being edited keeps the cleared value.
</details>

### @axelor/aos-mobile-hr

#### Fixes

- Translations: fix misspelled, untranslated and missing labels
- Timesheets: no longer crash when a timesheet has no company
- Expense lines: respect the create and write permissions on expenses when adding lines to an expense

### @axelor/aos-mobile-helpdesk

#### Fixes

- Translations: fix misspelled, untranslated and missing labels

### @axelor/aos-mobile-crm

#### Fixes

- Opportunity details: show the assigned user
- CRM: make the score stars of leads, opportunities and prospects read-only for users without write access
- Tour: hide the validation of the tour and of its steps for users without write access

### @axelor/aos-mobile-manufacturing

#### Fixes

- Translations: fix misspelled, untranslated and missing labels
- Consumed and produced products: compare quantities as numbers for the card colour and the status filters
- Manufacturing order: give their own title to the notes from the sale order and from the sale order line

### @axelor/aos-mobile-stock

#### Fixes

- Translations: fix misspelled, untranslated and missing labels
- Stock: save the supplier arrival line conformity, hide Save on lines of realized internal moves and of customer deliveries that are no longer planned and register the supplier arrival list header on stock moves
- Picking widget: no longer show a wrong progress while loading

## [9.0.26] (2026-11-13)

### @axelor/aos-mobile-core

#### Features

- Files: upload and delete files through the action provider so registered providers can handle them

<details>
Files are now uploaded and deleted through the action provider, so the offline package can handle them.
- File inputs, signatures, the camera button and equipment pictures upload with useActionApi().upload().
- deleteMetaFile and custom field saves go through the action provider.
- A file picked offline and not uploaded yet can be shown and opened from the device, once a module registers a resolver with registerLocalFileResolver (useMetafileUri, AOSImage, openFileInExternalApp).
- Object fields in forms accept negative ids, used for files picked offline; only 0 is refused.
- Intervention answers name their intervention (matchers.parent), so finishing an intervention waits for its answers.
- Linked records keep their plain values, such as their name, and never their version, so a record saved offline keeps showing its links.
- The post, put, get and delete calls of axiosApiProvider accept an optional axios config, such as a timeout.
- uploadBase64 rejects when no file is given.

Migration: custom ActionApi implementations must add init(credentials), reset(), upload(file) and resolvePending(request).
</details>

#### Fixes

- Intervention details: show a message instead of crashing when the intervention is not available

<details>
When the intervention cannot be loaded, for example offline when it was not downloaded, the details screen shows a message instead of crashing, also after a refresh or a status change that brings nothing back, and the refresh button is hidden.
The user already loaded in the session is kept when it cannot be fetched again, for example offline, so the blocking popup saying that the user could not be retrieved no longer appears.
</details>

### @axelor/aos-mobile-ui

#### Fixes

- BottomBar: keep the item indicator in the button corner and let taps through on tablets
- Increment: keep the value when tapping into the field and leaving it, or using the + and - buttons, on values of 1 000 or more without decimals

<details>
Tapping into the field and leaving it without typing no longer changes the value.
The value saved is rounded to the decimals shown.
When the typed text is not a number, the field keeps the last valid number typed.
A typed value above the maximum is replaced by the maximum.
Negative numbers are shown with the minus sign in front ("-1 500" instead of "- 1 500").
Migration: unformatNumber is deprecated because it does not read back every value formatted by formatNumber; keep the number instead of reading it back from the text.
</details>

### @axelor/aos-mobile-intervention

#### Features

- Files: upload and delete files through the action provider so registered providers can handle them

<details>
Files are now uploaded and deleted through the action provider, so the offline package can handle them.
- File inputs, signatures, the camera button and equipment pictures upload with useActionApi().upload().
- deleteMetaFile and custom field saves go through the action provider.
- A file picked offline and not uploaded yet can be shown and opened from the device, once a module registers a resolver with registerLocalFileResolver (useMetafileUri, AOSImage, openFileInExternalApp).
- Object fields in forms accept negative ids, used for files picked offline; only 0 is refused.
- Intervention answers name their intervention (matchers.parent), so finishing an intervention waits for its answers.
- Linked records keep their plain values, such as their name, and never their version, so a record saved offline keeps showing its links.
- The post, put, get and delete calls of axiosApiProvider accept an optional axios config, such as a timeout.
- uploadBase64 rejects when no file is given.

Migration: custom ActionApi implementations must add init(credentials), reset(), upload(file) and resolvePending(request).
</details>

#### Fixes

- Intervention details: show a message instead of crashing when the intervention is not available

<details>
When the intervention cannot be loaded, for example offline when it was not downloaded, the details screen shows a message instead of crashing, also after a refresh or a status change that brings nothing back, and the refresh button is hidden.
The user already loaded in the session is kept when it cannot be fetched again, for example offline, so the blocking popup saying that the user could not be retrieved no longer appears.
</details>

## [9.0.25] (2026-11-06)

### @axelor/aos-mobile-ui

#### Fixes

- SelectionContainer: allow scrolling the list on Android when it overflows its parent container

## [9.0.24] (2026-11-04)

### @axelor/aos-mobile-core

#### Fixes

- Print generic action: only generate the print on demand instead of on each record opening
- UploadFileInput: display an error message when the file could not be uploaded

### @axelor/aos-mobile-stock

#### Features

- Product stock details: pre-fill the stock location with the user's default stock location when the workshop stock location is empty

## [9.0.23] (2026-10-30)

### @axelor/aos-mobile-core

#### Fixes

- Period input: compare dates without time by default to avoid a wrong period error on single-day periods

### @axelor/aos-mobile-ui

#### Features

- Button: add rightIconName prop to display an icon after the title

### @axelor/aos-mobile-quality

#### Fixes

- Control entry: reduce the size of the sample navigation buttons and enlarge the validation button

## [9.0.22] (2026-10-20)

### @axelor/aos-mobile-core

#### Features

- Mass scanner: vibrate and play an error sound when a scan fails

#### Fixes

- DateInput: prevent the popup from closing while selecting a date and restore the previous date on cancel
- Search and record views: display translated values and avoid duplicate server requests
- Field permissions: apply the hidden/read-only field rules configured in the ERP when using AOS endpoint
- Providers: remove store listeners when components unmount

### @axelor/aos-mobile-dms

#### Fixes

- Attached files: wait for the document creation before going back to display the created file instead of the empty directory popup

### @axelor/aos-mobile-quality

#### Fixes

- Quality improvement: save the defect being filled in when validating the form

### @axelor/aos-mobile-hr

#### Fixes

- Leave Request: redirect to the created leave request, or to the list of the created leave requests when several were created, after finishing a request
- Leave Request: prefill the quantity with the minimum between the available quantity and the quantity to be filled when selecting a leave reason
- Leave Request: Rename "Missing quantity" to "Quantity to be filled" to make it easier to understand

### @axelor/aos-mobile-stock

#### Fixes

- Internal move: disable the realize button while the request is pending to prevent multiple submissions

## [9.0.21] (2026-09-30)

### @axelor/aos-mobile-core

#### Fixes

- CustomFieldForm: allow displaying several studio field types and keep values of fields not displayed on save
- Files: keep the session when opening a file behind a server redirect
- Files: allow opening files whose name contains special characters
- Web views: load them in the background after login so they stay available without connection
- Web views: carry over the ERP session on iOS instead of asking the user to sign in again

### @axelor/aos-mobile-dms

#### Fixes

- DMS: recognize uppercase file extensions for the document icon, color and type filters

### @axelor/aos-mobile-sale

#### Fixes

- Catalog & cart: display the sale price and currency of the active company when they are managed per company

### @axelor/aos-mobile-quality

#### Fixes

- Quality improvement: fill product & client when coming from a MO or operation
- Control entry: display the attrs fields of the line alongside the entryAttrs ones

## [9.0.20] (2026-09-16)

### @axelor/aos-mobile-ui

#### Fixes

- Increment: send the typed quantity to the parent on each keystroke

<details>
The input only propagated its value when it lost focus, so a quantity typed then validated straight from a save button was ignored and the previous value was submitted. The value is now propagated while typing, and the external value no longer overwrites the field while it is focused.
</details>


## [9.0.19] (2026-09-10)

### @axelor/aos-mobile-manufacturing

#### Fixes

- ManufOrder & OperationOrder: avoid undefined issues on details view

## [9.0.18] (2026-09-08)

### @axelor/aos-mobile-core

#### Features

- Action requests: add getActionMessage helper to retrieve the message returned by an action response

<details>
An action can answer with a message instead of applying its changes. The helper reads that message from the response and returns it with its severity, so that a module can inform the user rather than silently treating the refusal as a result.
</details>


### @axelor/aos-mobile-intervention

#### Fixes

- Equipment: display the update action instead of the creation one when the form is opened on an existing equipment

<details>
When duplicating an equipment, the form of the copy offered the creation action, so validating it added yet another equipment. The available action now depends on the equipment actually opened in the form.
</details>


### @axelor/aos-mobile-quality

#### Fixes

- Control entry: display the message returned by the server when the conformity evaluation fails

### @axelor/aos-mobile-hr

#### Features

- Leave request: allow the cancellation of a request on every status except canceled
- Leave request: add the return to draft status action on refused and canceled requests

#### Fixes

- Leave request: recompute the duration when the period of the request is modified
- Leave request: prevent the modification of a request once it has been sent for validation

<details>
Any leave request could be modified from the mobile application, including validated ones. As in the web application, a request can now be modified when it is in draft or canceled status, and when it is waiting validation by the user in charge of validating it. Validated and refused requests can no longer be modified.
</details>


### @axelor/aos-mobile-manufacturing

#### Fixes

- Operation order: display the error returned by the server when the timer status update fails

## [9.0.17] (2026-08-21)

### @axelor/aos-mobile-core

#### Features

- Forms: place fields and panels on the 12 columns grid with their colSpan

<details>
Custom fields and custom panels configured in the studio now follow the colSpan defined on the ERP, on the same scale of 12 columns as the web: several fields share a line when their colSpan allow it, and the next one moves to a new line when the line is full. Fields and panels without any colSpan keep their current full width display, so existing forms are unchanged. The colSpan can also be set on the fields of the forms written in the applications, where it was previously only available on the panels.
</details>

#### Changes

- Custom fields form: improve display and input performances on forms with a high number of fields

<details>
The metadata of a model (field configuration, selection values, field types) is now fetched once per session and shared by every form of that model, so reopening a form no longer waits for them. Selection values are also resolved before the form is displayed, which avoids the fields being filled in a second time after the form appears.
</details>

#### Fixes

- Forms: fix the widgets which were overflowing when a field does not take the whole width
- Custom fields form: display a selection field as a picker even when it is not flagged as a selection field

### @axelor/aos-mobile-ui

#### Fixes

- Forms: fix the widgets which were overflowing when a field does not take the whole width
- Picker: improve the display and the selection when the field is narrow

<details>
On a narrow picker, the title kept its full width and pushed the icon onto the border of the button. The title now gives its space back to the icon, and displays on several lines instead of being truncated. The selection of such a field also opens in a modal rather than in a dropdown under the field, as the date input already did: the list no longer covers the neighbour fields, the options are readable in full, and the field no longer grows to make room for the list when it opens. A picker taking the whole width keeps its dropdown.
</details>

## [9.0.16] (2026-08-07)

### @axelor/aos-mobile-core

#### Fixes

- Header: hide the saved filters action on screens that do not declare it, so a form used for both creation and edition shows no generic action in creation mode

### @axelor/aos-mobile-quality

#### Fixes

- ControlEntry: sort lines by plan line priority instead of id

## [9.0.15] (2026-07-31)

### @axelor/aos-mobile-core

#### Features

- Form view: manage hidden and readonly conditions on panels

#### Changes

- Field parser: expose the entity version returned as $version by the API under the standard version field, on nested objects too

#### Fixes

- Custom forms: correctly evaluate display conditions using fields which have no value yet

<details>
A condition referencing a field that was still empty could not be evaluated and was considered as not verified. Empty fields are now taken into account as empty values, so a condition such as 'this field is not filled' behaves as expected on a blank form.
</details>

- Custom forms: apply the visibility and readonly conditions configured on panels

<details>
Panels configured as hidden or readonly, or with a display, hide or readonly condition, were always visible and editable on mobile. They now follow the same rules as the fields they contain, and a panel displayed as readonly applies to its whole content.
</details>

### @axelor/aos-mobile-quality

#### Changes

- Control entry: harmonize the display of control entries and samples with the other lists of the application

#### Fixes

- ControlEntry: add missing screen config to get generic header actions on details and control filling views

### @axelor/aos-mobile-stock

#### Fixes

- Stock correction: fix the tracking number selection that prevented creating a correction

## [9.0.14] (2026-07-22)

### @axelor/aos-mobile-stock

#### Fixes

- Stock move: refresh record before realize to avoid version conflict
- Stock move lines: filter completed lines based on their status instead of quantity

## [9.0.13] (2026-06-19)

### @axelor/aos-mobile-stock

#### Fixes

- Stock move lines: resolve rack value flickering when displaying lines

## [9.0.12] (2026-06-16)

### @axelor/aos-mobile-core

#### Fixes

- Mass scanner: process the scan only on the focused screen so the action runs once when a scan key is shared
- ScannerAutocompleteSearch: prevent the search bar from automatically stealing the scan key from an active mass scanner

### @axelor/aos-mobile-hr

#### Fixes

- Leave requests: resolve display issue on manager buttons

### @axelor/aos-mobile-stock

#### Features

- Stock move lines: add possibility to enable the mass scanner from the complete list view

## [9.0.11] (2026-06-12)

### @axelor/aos-mobile-core

#### Features

- Authentication: add MFA support (TOTP and email)

#### Fixes

- Drawer: add possibility to close inner menu
- Search requests: exclude nested array fields from field list

<details>
Array fields declared inside a sub-object schema (e.g. task.project.projectTaskCategorySet) were included in the fields list sent to search endpoints. The backend does not support fetching nested collection fields through a search request, which can cause errors or unexpected empty results. Those fields are now automatically excluded from search requests while still being requested on fetch requests. Developers who relied on the previous behaviour can opt back in by passing includeNestedArrayFields: true to createStandardSearch.
</details>

### @axelor/aos-mobile-message

#### Fixes

- MailMessage: translate track field titles, selection values and event texts

### @axelor/aos-mobile-stock

#### Fixes

- Stock move lines: align card border color with list filter status colors

## [9.0.10] (2026-05-05)

### @axelor/aos-mobile-stock

#### Features

- Supplier arrival: add supplier shipment details section on the details screen

<details>
A collapsible 'Shipment details' section is now visible on the supplier arrival details screen, showing the supplier shipment reference and date. An edit button inside this section allows users to fill in or update these fields (with barcode scan support for the reference) at any time before realizing the move.
</details>

#### Fixes

- Supplier arrival: block realization when required shipment details are missing

<details>
When the AppStock configuration 'isRequiredShipmentSupplierDetails' is enabled, attempting to realize a supplier arrival with a missing shipment reference or date no longer results in a server error. A popup is now displayed to let the user fill in the missing information before proceeding with the realization.
</details>

## [9.0.9] (2026-04-22)

### @axelor/aos-mobile-core

#### Fixes

- PlanningView: ingore events when dates are inconsistent (start date after end date)
- Route switcher: compute Traceback route only once user is connected to avoid stale config

### @axelor/aos-mobile-stock

#### Changes

- Rack management: reduce server load when loading stock move line lists

<details>
Stock move line lists (customer deliveries, supplier arrivals, internal moves) now fetch rack information for all lines in a single request instead of one request per line. Only the rack field is retrieved, reducing both the number of requests and the size of each response.
</details>

#### Fixes

- Rack management: display locker information on stock move line detail screens

## [9.0.8] (2026-04-14)

### @axelor/aos-mobile-core

#### Fixes

- Formula helpers: fix null/undefined object state handling in formula evaluation
- Action api provider: improve types
- Mass scanner: resolve refresh issue which was evaluating the scan value twice on Zebra

### @axelor/aos-mobile-hr

#### Fixes

- Leave requests: add default values for startOn and endOn select on creation assistant

## [9.0.7] (2026-04-03)

### @axelor/aos-mobile-core

#### Features

- Filters: add support for web view context when loading saved filters

#### Changes

- Filter popup: simplify integration with header action system
- Print popup: simplify integration with header action system

#### Fixes

- Header actions: fix multiple popups opening simultaneously when navigating between screens

<details>
When several screens had a filter or print action enabled, navigating between them caused all popups to open at once when pressing the action on any screen. Popup visibility is now managed per screen.
</details>

### @axelor/aos-mobile-maintenance

#### Fixes

- Filters: add the correct web view context on all list screens

### @axelor/aos-mobile-purchase

#### Fixes

- Filters: add the correct web view context on all list screens

### @axelor/aos-mobile-sale

#### Fixes

- Filters: add the correct web view context on all list screens

### @axelor/aos-mobile-project

#### Fixes

- Filters: add the correct web view context on all list screens

### @axelor/aos-mobile-intervention

#### Fixes

- Filters: add the correct web view context on all list screens

### @axelor/aos-mobile-quality

#### Fixes

- Filters: add the correct web view context on all list screens

### @axelor/aos-mobile-hr

#### Fixes

- Filters: add the correct web view context on all list screens

### @axelor/aos-mobile-helpdesk

#### Changes

- Ticket list screens: split header action key into helpdesk_myTicket_list and helpdesk_myTeamTicket_list

#### Fixes

- Filters: add the correct web view context on all list screens

### @axelor/aos-mobile-crm

#### Fixes

- Filters: add the correct web view context on all list screens

### @axelor/aos-mobile-manufacturing

#### Fixes

- Filters: add the correct web view context on all list screens

### @axelor/aos-mobile-stock

#### Fixes

- Filters: add the correct web view context on all list screens

## [9.0.6] (2026-03-31)

### @axelor/aos-mobile-hr

#### Fixes

- ExpenseLine: resolve update issue with justification file

## [9.0.5] (2026-03-30)

### @axelor/aos-mobile-hr

#### Changes

- Managed employees: add hook to fetch values when using total

#### Fixes

- Unit helper: avoid crash when duration unit is null

## [9.0.4] (2026-03-11)

### @axelor/aos-mobile-core

#### Fixes

- Date helpers: add default value for locale on getFromNowDate function to avoid undefined issue

### @axelor/aos-mobile-ui

#### Features

- Button: add numberOfLines prop to control text line wrapping

#### Fixes

- Button: improve style to avoid overlap issue with icon

### @axelor/aos-mobile-message

#### Fixes

- MailMessage: avoid undefined issue if the body doesn't contain any tracks or tags
- MailMessage: check model & modelId before fetching subscribers and unread messages

### @axelor/aos-mobile-stock

#### Fixes

- Details screens: avoid stale data and infinite loading on request failure

## [9.0.3] (2026-03-03)

### @axelor/aos-mobile-core

#### Changes

- Shortcut: improve display to align text

#### Fixes

- AOP filters: avoid conflicts between mounted screens

### @axelor/aos-mobile-quality

#### Fixes

- Screen: avoid params crash when screen is usable on shortcuts

### @axelor/aos-mobile-hr

#### Fixes

- Screen: avoid params crash when screen is usable on shortcuts

### @axelor/aos-mobile-crm

#### Fixes

- Screen: avoid params crash when screen is usable on shortcuts

## [9.0.2] (2026-02-04)

### @axelor/aos-mobile-ui

#### Features

- Picker: add possibility to have labels on multiple lines through new prop multiLineLabels

## [9.0.1] (2026-01-29)

### @axelor/aos-mobile-core

#### Fixes

- AOS compatibility: propagates compatibility when adding a menu to another module
- Android: restore cleartext option for webviews integration

## [9.0.0] (2026-01-20)

This release brings a major update to the project’s dependencies, including React Native, now upgraded to version 0.83.x. It also removes the Reactotron integration in favor of React Native DevTools, which now handles all debugging features (console, network, etc.).

### @axelor/aos-mobile-core

#### Fixes

- Login: allow session cookie with - character to match AOP changes

[9.0.31]: https://github.com/axelor/axelor-mobile/compare/9.0.30...9.0.31
[9.0.30]: https://github.com/axelor/axelor-mobile/compare/9.0.29...9.0.30
[9.0.29]: https://github.com/axelor/axelor-mobile/compare/9.0.28...9.0.29
[9.0.28]: https://github.com/axelor/axelor-mobile/compare/9.0.27...9.0.28
[9.0.27]: https://github.com/axelor/axelor-mobile/compare/9.0.26...9.0.27
[9.0.26]: https://github.com/axelor/axelor-mobile/compare/9.0.25...9.0.26
[9.0.25]: https://github.com/axelor/axelor-mobile/compare/9.0.24...9.0.25
[9.0.24]: https://github.com/axelor/axelor-mobile/compare/9.0.23...9.0.24
[9.0.23]: https://github.com/axelor/axelor-mobile/compare/9.0.22...9.0.23
[9.0.22]: https://github.com/axelor/axelor-mobile/compare/9.0.21...9.0.22
[9.0.21]: https://github.com/axelor/axelor-mobile/compare/9.0.20...9.0.21
[9.0.20]: https://github.com/axelor/axelor-mobile/compare/9.0.19...9.0.20
[9.0.19]: https://github.com/axelor/axelor-mobile/compare/9.0.18...9.0.19
[9.0.18]: https://github.com/axelor/axelor-mobile/compare/9.0.17...9.0.18
[9.0.17]: https://github.com/axelor/axelor-mobile/compare/9.0.16...9.0.17
[9.0.16]: https://github.com/axelor/axelor-mobile/compare/9.0.15...9.0.16
[9.0.15]: https://github.com/axelor/axelor-mobile/compare/9.0.14...9.0.15
[9.0.14]: https://github.com/axelor/axelor-mobile/compare/9.0.13...9.0.14
[9.0.13]: https://github.com/axelor/axelor-mobile/compare/9.0.12...9.0.13
[9.0.12]: https://github.com/axelor/axelor-mobile/compare/9.0.11...9.0.12
[9.0.11]: https://github.com/axelor/axelor-mobile/compare/9.0.10...9.0.11
[9.0.10]: https://github.com/axelor/axelor-mobile/compare/9.0.9...9.0.10
[9.0.9]: https://github.com/axelor/axelor-mobile/compare/9.0.8...9.0.9
[9.0.8]: https://github.com/axelor/axelor-mobile/compare/9.0.7...9.0.8
[9.0.7]: https://github.com/axelor/axelor-mobile/compare/9.0.6...9.0.7
[9.0.6]: https://github.com/axelor/axelor-mobile/compare/9.0.5...9.0.6
[9.0.5]: https://github.com/axelor/axelor-mobile/compare/9.0.4...9.0.5
[9.0.4]: https://github.com/axelor/axelor-mobile/compare/9.0.3...9.0.4
[9.0.3]: https://github.com/axelor/axelor-mobile/compare/9.0.2...9.0.3
[9.0.2]: https://github.com/axelor/axelor-mobile/compare/9.0.1...9.0.2
[9.0.1]: https://github.com/axelor/axelor-mobile/compare/9.0.0...9.0.1
[9.0.0]: https://github.com/axelor/axelor-mobile/compare/8.5.5...9.0.0
