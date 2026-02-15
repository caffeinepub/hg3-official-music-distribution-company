import Map "mo:core/Map";
import Text "mo:core/Text";
import Order "mo:core/Order";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Initialize the user system state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  include MixinStorage();

  // User Profile Management
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Release Management
  type YouTubeStatus = {
    #notConnected;
    #connected;
    #uploadInProgress;
    #uploaded : { videoId : Text; url : Text };
  };

  module YouTubeStatus {
    public func compare(a : YouTubeStatus, b : YouTubeStatus) : Order.Order {
      switch (a, b) {
        case (#notConnected, #notConnected) { #equal };
        case (#notConnected, _) { #less };
        case (#connected, #notConnected) { #greater };
        case (#connected, #connected) { #equal };
        case (#connected, _) { #less };
        case (#uploadInProgress, #uploaded _) { #less };
        case (#uploadInProgress, _) { #greater };
        case (#uploaded _, #uploaded _) { #equal };
        case (#uploaded _, _) { #greater };
      };
    };
  };

  type Release = {
    id : Text;
    owner : Principal;
    title : Text;
    description : Text;
    artist : Text;
    artwork : ?Storage.ExternalBlob;
    audioFiles : [Storage.ExternalBlob];
    youtubeStatus : YouTubeStatus;
  };

  module Release {
    public func compare(a : Release, b : Release) : Order.Order {
      Text.compare(a.title, b.title);
    };

    public func compareByYouTubeStatus(a : Release, b : Release) : Order.Order {
      switch (YouTubeStatus.compare(a.youtubeStatus, b.youtubeStatus)) {
        case (#equal) { Text.compare(a.title, b.title) };
        case (order) { order };
      };
    };
  };

  let releases = Map.empty<Text, Release>();

  public shared ({ caller }) func createRelease(id : Text, title : Text, description : Text, artist : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create releases");
    };
    if (releases.containsKey(id)) {
      Runtime.trap("Release with this ID already exists");
    };
    let newRelease : Release = {
      id;
      owner = caller;
      title;
      description;
      artist;
      artwork = null;
      audioFiles = [];
      youtubeStatus = #notConnected;
    };
    releases.add(id, newRelease);
  };

  public query ({ caller }) func getRelease(id : Text) : async Release {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view releases");
    };
    switch (releases.get(id)) {
      case (null) { Runtime.trap("Release not found") };
      case (?release) {
        if (release.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own releases");
        };
        release;
      };
    };
  };

  public query ({ caller }) func getAllReleases() : async [Release] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view releases");
    };
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    let allReleases = releases.values().toArray();
    if (isAdmin) {
      allReleases.sort();
    } else {
      allReleases.filter(func(r : Release) : Bool { r.owner == caller }).sort();
    };
  };

  public query ({ caller }) func getReleasesByYouTubeStatus() : async [Release] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view releases");
    };
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    let allReleases = releases.values().toArray();
    if (isAdmin) {
      allReleases.sort(Release.compareByYouTubeStatus);
    } else {
      allReleases.filter(func(r : Release) : Bool { r.owner == caller }).sort(Release.compareByYouTubeStatus);
    };
  };

  public shared ({ caller }) func addArtwork(releaseId : Text, blob : Storage.ExternalBlob) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add artwork");
    };
    switch (releases.get(releaseId)) {
      case (null) { Runtime.trap("Release not found") };
      case (?release) {
        if (release.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only modify your own releases");
        };
        let updatedRelease = {
          id = release.id;
          owner = release.owner;
          title = release.title;
          description = release.description;
          artist = release.artist;
          artwork = ?blob;
          audioFiles = release.audioFiles;
          youtubeStatus = release.youtubeStatus;
        };
        releases.add(releaseId, updatedRelease);
      };
    };
  };

  public shared ({ caller }) func addAudioFile(releaseId : Text, blob : Storage.ExternalBlob) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add audio files");
    };
    switch (releases.get(releaseId)) {
      case (null) { Runtime.trap("Release not found") };
      case (?release) {
        if (release.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only modify your own releases");
        };
        let audioFilesList = List.fromArray(release.audioFiles);
        audioFilesList.add(blob);
        let updatedRelease = {
          id = release.id;
          owner = release.owner;
          title = release.title;
          description = release.description;
          artist = release.artist;
          artwork = release.artwork;
          audioFiles = audioFilesList.toArray();
          youtubeStatus = release.youtubeStatus;
        };
        releases.add(releaseId, updatedRelease);
      };
    };
  };

  public shared ({ caller }) func updateYouTubeStatus(releaseId : Text, status : YouTubeStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update YouTube status");
    };
    switch (releases.get(releaseId)) {
      case (null) { Runtime.trap("Release not found") };
      case (?release) {
        if (release.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only modify your own releases");
        };
        let updatedRelease = {
          id = release.id;
          owner = release.owner;
          title = release.title;
          description = release.description;
          artist = release.artist;
          artwork = release.artwork;
          audioFiles = release.audioFiles;
          youtubeStatus = status;
        };
        releases.add(releaseId, updatedRelease);
      };
    };
  };

  public shared ({ caller }) func deleteRelease(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete releases");
    };
    switch (releases.get(id)) {
      case (null) { Runtime.trap("Release not found") };
      case (?release) {
        if (release.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only delete your own releases");
        };
        releases.remove(id);
      };
    };
  };
};
