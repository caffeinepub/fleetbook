import Stripe "stripe/stripe";
import Text "mo:core/Text";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import OutCall "http-outcalls/outcall";
import Time "mo:core/Time";



actor {
  // Authorization state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User profile type
  public type UserProfile = {
    name : Text;
    phone : ?Text;
    email : ?Text;
    city : ?Text;
    companyName : ?Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // Subscription tiers
  public type Tier = {
    name : Text;
    vehicleLimit : Nat;
    priceInCents : Nat;
  };

  // Subscription record
  public type Subscription = {
    tierName : Text;
    purchaseTime : Int;
    active : Bool;
  };

  // Combined subscription info for admin dashboard
  public type SubscriptionRequest = {
    userProfile : UserProfile;
    subscription : Subscription;
  };

  // Persistent tier store as actor variable
  let tierStore = Map.empty<Text, Tier>();

  // Store session ownership for authorization
  let sessionOwners = Map.empty<Text, Principal>();

  // Helper functions for persistent tier store
  func addTier(tier : Tier) {
    tierStore.add(tier.name, tier);
  };

  public query func getAllTiers() : async [Tier] {
    tierStore.values().toArray();
  };

  public query func getTierByName(name : Text) : async ?Tier {
    tierStore.get(name);
  };

  // Deprecated: non-persistent tier initialization
  public shared ({ caller }) func initializeTiers() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };

    addTier({ name = "100 vehicles"; vehicleLimit = 100; priceInCents = 350000 });
    addTier({ name = "500 vehicles"; vehicleLimit = 500; priceInCents = 900000 });
    addTier({ name = "1000 vehicles"; vehicleLimit = 1000; priceInCents = 1250000 });
    addTier({ name = "5000 vehicles"; vehicleLimit = 5000; priceInCents = 1500000 });
  };

  // Store subscriptions per user
  let subscriptions = Map.empty<Principal, Subscription>();

  // Stripe integration
  var configuration : ?Stripe.StripeConfiguration = null;

  public query func isStripeConfigured() : async Bool {
    configuration != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    configuration := ?config;
  };

  func getStripeConfiguration() : Stripe.StripeConfiguration {
    switch (configuration) {
      case (null) { Runtime.trap("Stripe needs to be first configured") };
      case (?value) { value };
    };
  };

  public shared ({ caller }) func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    // Verify caller owns this session or is admin
    switch (sessionOwners.get(sessionId)) {
      case null {
        Runtime.trap("Unauthorized: Session not found or access denied");
      };
      case (?owner) {
        if (caller != owner and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only check your own session status");
        };
      };
    };
    await Stripe.getSessionStatus(getStripeConfiguration(), sessionId, transform);
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create checkout sessions");
    };

    let sessionId = await Stripe.createCheckoutSession(getStripeConfiguration(), caller, items, successUrl, cancelUrl, transform);

    // Store session ownership for later authorization
    sessionOwners.add(sessionId, caller);

    sessionId;
  };

  // User profile functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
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

  // Subscription functions
  public query ({ caller }) func getActiveSubscription() : async ?Subscription {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view subscriptions");
    };
    subscriptions.get(caller);
  };

  public shared ({ caller }) func purchaseSubscription(tierName : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can purchase subscriptions");
    };

    // Verify tier exists
    switch (tierStore.get(tierName)) {
      case null {
        Runtime.trap("Invalid tier name");
      };
      case (?tier) {
        // Create subscription record
        let subscription : Subscription = {
          tierName = tierName;
          purchaseTime = Time.now();
          active = true;
        };
        subscriptions.add(caller, subscription);
      };
    };
  };

  public shared ({ caller }) func cancelSubscription() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can cancel subscriptions");
    };

    switch (subscriptions.get(caller)) {
      case null {
        Runtime.trap("No active subscription found");
      };
      case (?sub) {
        let updatedSub : Subscription = {
          tierName = sub.tierName;
          purchaseTime = sub.purchaseTime;
          active = false;
        };
        subscriptions.add(caller, updatedSub);
      };
    };
  };

  // Admin function to view all subscriptions with user profiles
  public query ({ caller }) func getAllSubscriptionRequests() : async [SubscriptionRequest] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all subscriptions");
    };

    subscriptions.entries().map<(Principal, Subscription), SubscriptionRequest>(
      func((user, sub)) {
        let userProfile = switch (userProfiles.get(user)) {
          case (null) {
            {
              name = "Unknown user";
              phone = null;
              email = null;
              city = null;
              companyName = null;
            };
          };
          case (?profile) { profile };
        };

        {
          userProfile;
          subscription = sub;
        };
      }
    ).toArray();
  };

  // Admin function to manage user subscriptions
  public shared ({ caller }) func updateUserSubscription(user : Principal, subscription : Subscription) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update user subscriptions");
    };
    subscriptions.add(user, subscription);
  };

  // Transform function for HTTP outcalls
  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };
};
